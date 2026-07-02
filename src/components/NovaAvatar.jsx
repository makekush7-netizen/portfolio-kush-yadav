import React, { useEffect, useRef, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { VRMLoaderPlugin } from '@pixiv/three-vrm';

const _vrmCache = {};
const _clipCache = {};

const mixamoVRMRigMap = {
  mixamorigHips: 'hips', mixamorigSpine: 'spine',
  mixamorigSpine1: 'chest', mixamorigSpine2: 'upperChest',
  mixamorigNeck: 'neck', mixamorigHead: 'head',
  mixamorigLeftShoulder: 'leftShoulder', mixamorigLeftArm: 'leftUpperArm',
  mixamorigLeftForeArm: 'leftLowerArm', mixamorigLeftHand: 'leftHand',
  mixamorigRightShoulder: 'rightShoulder', mixamorigRightArm: 'rightUpperArm',
  mixamorigRightForeArm: 'rightLowerArm', mixamorigRightHand: 'rightHand',
  mixamorigLeftUpLeg: 'leftUpperLeg', mixamorigLeftLeg: 'leftLowerLeg',
  mixamorigLeftFoot: 'leftFoot', mixamorigRightUpLeg: 'rightUpperLeg',
  mixamorigRightLeg: 'rightLowerLeg', mixamorigRightFoot: 'rightFoot',
};

function loadMixamoAnimation(url, vrm) {
  const loader = new FBXLoader();
  return loader.loadAsync(url).then((asset) => {
    const clip = THREE.AnimationClip.findByName(asset.animations, 'mixamo.com');
    if (!clip) return null;
    const tracks = [];
    const restRotationInverse = new THREE.Quaternion();
    const parentRestWorldRotation = new THREE.Quaternion();
    const _quatA = new THREE.Quaternion();
    const _vec3 = new THREE.Vector3();

    const hipsObj = asset.getObjectByName('mixamorigHips');
    const motionHipsHeight = hipsObj ? hipsObj.position.y : 1.0;
    const vrmHipsY = vrm.humanoid?.getNormalizedBoneNode('hips').getWorldPosition(_vec3).y || 1.0;
    const vrmRootY = vrm.scene.getWorldPosition(_vec3).y || 0.0;
    const vrmHipsHeight = Math.abs(vrmHipsY - vrmRootY);
    const hipsPositionScale = vrmHipsHeight / motionHipsHeight;

    clip.tracks.forEach((track) => {
      const trackSplitted = track.name.split('.');
      const mixamoRigName = trackSplitted[0];
      const vrmBoneName = mixamoVRMRigMap[mixamoRigName];
      if (!vrmBoneName) return;

      const vrmNode = vrm.humanoid?.getNormalizedBoneNode(vrmBoneName);
      const vrmNodeName = vrmNode?.name;
      const mixamoRigNode = asset.getObjectByName(mixamoRigName);

      if (vrmNodeName && mixamoRigNode) {
        const propertyName = trackSplitted[1];
        mixamoRigNode.getWorldQuaternion(restRotationInverse).invert();
        mixamoRigNode.parent.getWorldQuaternion(parentRestWorldRotation);

        if (track instanceof THREE.QuaternionKeyframeTrack) {
          for (let i = 0; i < track.values.length; i += 4) {
            const flatQuat = track.values.slice(i, i + 4);
            _quatA.fromArray(flatQuat);
            _quatA.premultiply(parentRestWorldRotation).multiply(restRotationInverse);
            _quatA.toArray(flatQuat);
            flatQuat.forEach((v, index) => { track.values[index + i] = v; });
          }
          tracks.push(new THREE.QuaternionKeyframeTrack(
            `${vrmNodeName}.${propertyName}`, track.times,
            track.values.map((v, i) => (vrm.meta?.metaVersion === '0' && i % 2 === 0 ? -v : v))
          ));
        } else if (track instanceof THREE.VectorKeyframeTrack) {
          let value = track.values.map((v, i) =>
            (vrm.meta?.metaVersion === '0' && i % 3 !== 1 ? -v : v) * hipsPositionScale
          );
          if (vrmBoneName === 'hips' && propertyName === 'position') {
            for (let i = 0; i < value.length; i += 3) {
              value[i] = 0;
              value[i + 2] = 0;
            }
          }
          tracks.push(new THREE.VectorKeyframeTrack(
            `${vrmNodeName}.${propertyName}`, track.times, value
          ));
        }
      }
    });
    return new THREE.AnimationClip(url, clip.duration, tracks);
  });
}

function getCachedVRM(url) {
  if (!_vrmCache[url]) {
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));
    _vrmCache[url] = new Promise((resolve, reject) => {
      loader.load(url, (gltf) => {
        const v = gltf.userData.vrm;
        if (!v) { reject(new Error('No VRM found')); return; }
        v.scene.traverse((obj) => { if (obj.isMesh) obj.frustumCulled = false; });
        resolve(v);
      }, undefined, reject);
    });
  }
  return _vrmCache[url];
}

function getCachedClip(url, vrm) {
  const key = url + '__' + (vrm.meta?.name || 'vrm');
  if (!_clipCache[key]) {
    _clipCache[key] = loadMixamoAnimation(url, vrm).catch(err => {
      console.warn('[VRM] clip failed:', url, err);
      return null;
    });
  }
  return _clipCache[key];
}

function VRMInnerModel({ isTalking }) {
  const [vrm, setVrm] = useState(null);
  const mixerRef = useRef(null);
  const actionsRef = useRef({});
  const currentActionRef = useRef(null);

  useEffect(() => {
    let active = true;
    getCachedVRM('/assets/models/nova.vrm').then((vrmInstance) => {
      if (!active) return;
      const mixer = new THREE.AnimationMixer(vrmInstance.scene);
      mixerRef.current = mixer;

      Promise.all([
        getCachedClip('/assets/models/Idle.fbx', vrmInstance),
        getCachedClip('/assets/models/Talking.fbx', vrmInstance)
      ]).then(([idleClip, talkingClip]) => {
        if (!active) return;
        if (idleClip) actionsRef.current['idle'] = mixer.clipAction(idleClip);
        if (talkingClip) actionsRef.current['talking'] = mixer.clipAction(talkingClip);

        const defaultAction = actionsRef.current['idle'];
        if (defaultAction) {
          defaultAction.play();
          currentActionRef.current = defaultAction;
        }
        setVrm(vrmInstance);
      });
    });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!vrm) return;
    const targetAction = isTalking ? 'talking' : 'idle';
    const next = actionsRef.current[targetAction];
    const current = currentActionRef.current;

    if (next && current && next !== current) {
      next.reset().play();
      next.crossFadeFrom(current, 0.3, true);
      currentActionRef.current = next;
    } else if (next && !current) {
      next.play();
      currentActionRef.current = next;
    }
  }, [isTalking, vrm]);

  const blinkTimerRef = useRef(0);
  const nextBlinkRef = useRef(4 + Math.random() * 4);
  const idleTimeRef = useRef(0);

  useFrame((state, delta) => {
    if (vrm) {
      vrm.update(delta);
    }
    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }

    blinkTimerRef.current += delta;
    idleTimeRef.current += delta;

    if (vrm) {
      const breathe = 1 + Math.sin(idleTimeRef.current * 1.5) * 0.005;
      vrm.scene.scale.setScalar(breathe * 2.1);

      // Animate mouth when talking
      if (isTalking) {
        // Create natural mouth opening animation using a combination of sine waves
        const mouthOpen = Math.abs(Math.sin(idleTimeRef.current * 12.0) * 0.7 + Math.sin(idleTimeRef.current * 7.0) * 0.3);
        // Try setting 'aa' expression (VRM 1.0 standard is 'aa', VRM 0.x is usually 'a' or preset name)
        if (vrm.expressionManager) {
          vrm.expressionManager.setValue('aa', mouthOpen);
          vrm.expressionManager.setValue('ih', mouthOpen * 0.15);
          vrm.expressionManager.setValue('oh', mouthOpen * 0.2);
        }
      } else {
        if (vrm.expressionManager) {
          vrm.expressionManager.setValue('aa', 0);
          vrm.expressionManager.setValue('ih', 0);
          vrm.expressionManager.setValue('oh', 0);
        }
      }
    }

    if (blinkTimerRef.current > nextBlinkRef.current) {
      blinkTimerRef.current = 0;
      nextBlinkRef.current = 4 + Math.random() * 4;
      if (vrm) {
        if (vrm.expressionManager) {
          vrm.expressionManager.setValue('blink', 1.0);
          setTimeout(() => {
            if (vrm && vrm.expressionManager) vrm.expressionManager.setValue('blink', 0.0);
          }, 150);
        }
      }
    }

    if (vrm && vrm.lookAt) {
      vrm.lookAt.target = state.camera;
    }
  });

  if (!vrm) return null;

  // Use the verified AriaOSAgent positions
  return (
    <primitive 
      object={vrm.scene} 
      position={[0, -1.25, 0]} 
      rotation={[0, Math.PI, 0]} 
    />
  );
}

export default function NovaAvatar({ isTalking }) {
  return (
    <div className="nova-vrm-container">
      <Canvas
        camera={{ position: [0, 1.35, 2.6], fov: 32 }}
        onCreated={({ camera, gl }) => {
          camera.lookAt(0, 1.25, 0);
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
        }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
        dpr={[1, 1.25]}
        frameloop="always"
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, 4, 3]} intensity={1.8} color="#fffcf5" />
        <directionalLight position={[-2, 2, -1]} intensity={0.9} color="#e5cc9f" />
        <Suspense fallback={null}>
          <VRMInnerModel isTalking={isTalking} />
        </Suspense>
      </Canvas>
    </div>
  );
}
