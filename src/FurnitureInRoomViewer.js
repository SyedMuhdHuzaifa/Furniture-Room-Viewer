import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import './styles.css';

function DraggableFurniture({ url, rotationY, onDragEnd, setControlsEnabled }) {
  const { scene } = useGLTF(url);
  const ref = useRef();
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState(new THREE.Vector3());
  const { raycaster, mouse, camera } = useThree();

  useFrame(() => {
    if (dragging) {
      raycaster.setFromCamera(mouse, camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const intersectPoint = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, intersectPoint);
      if (ref.current) {
        ref.current.position.copy(intersectPoint.add(offset));
      }
    }
  });

  const handlePointerDown = (e) => {
    e.stopPropagation();
    setDragging(true);
    setControlsEnabled(false);
    const intersectPoint = e.point.clone();
    const objectPos = ref.current.position.clone();
    setOffset(objectPos.sub(intersectPoint));
  };

  const handlePointerUp = () => {
    setDragging(false);
    setControlsEnabled(true);
    if (onDragEnd) onDragEnd(ref.current.position);
  };

  return (
    <primitive
      object={scene}
      ref={ref}
      scale={1}
      position={[0, 0, 0]}
      rotation={[0, rotationY, 0]}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    />
  );
}

function RoomBackground({ image }) {
  const texture = new THREE.TextureLoader().load(image);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.x = -1;
  texture.colorSpace = THREE.SRGBColorSpace;

  return (
    <mesh>
      <sphereGeometry args={[50, 64, 64]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}

function CameraControls({ enabled }) {
  const controlsRef = useRef();
  useFrame(() => {
    if (controlsRef.current) {
      controlsRef.current.enabled = enabled;
    }
  });
  return <OrbitControls ref={controlsRef} enableZoom={true} />;
}

export default function FurnitureInRoomViewer() {
  const location = useLocation();
  const selectedFurniture = location.state?.selectedFurniture;

  const [roomImage, setRoomImage] = useState(null);
  const [rotationY, setRotationY] = useState(0);
  const [controlsEnabled, setControlsEnabled] = useState(true);
  const [imageError, setImageError] = useState('');

  const furnitureURL = selectedFurniture?.url || '/chair.glb';

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setImageError('Choose a JPEG, PNG, or WebP image under 8 MB.');
      return;
    }
    setImageError('');
    const reader = new FileReader();
    reader.onload = () => setRoomImage(reader.result);
    reader.onerror = () => setImageError('The photo could not be read.');
    reader.readAsDataURL(file);
  };

  const handleRotationChange = (e) => {
    const degrees = parseFloat(e.target.value);
    setRotationY(THREE.MathUtils.degToRad(degrees));
  };

  return (
    <section className="room-view">
      <h1>{selectedFurniture?.name || 'Room preview'}</h1>
      <p>Rotate the model or add a room photo to preview it against your own background.</p>
      <div className="store-tools">
        <label>Room photo (optional)
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} />
        </label>
        <label>Rotation
          <input type="range" min="0" max="360" defaultValue="0" onChange={handleRotationChange} />
        </label>
        {roomImage && <button type="button" onClick={() => setRoomImage(null)}>Remove photo</button>}
      </div>
      {imageError && <p role="alert">{imageError}</p>}
      <div className="room-canvas">
          <Canvas camera={{ position: [0, 1.5, 5] }}>
            {roomImage && <RoomBackground image={roomImage} />}
            <ambientLight intensity={1} />
            <directionalLight position={[10, 10, 5]} intensity={1} />

            <DraggableFurniture
              key={furnitureURL}
              url={furnitureURL}
              rotationY={rotationY}
              setControlsEnabled={setControlsEnabled}
            />

            <CameraControls enabled={controlsEnabled} />
          </Canvas>
      </div>
    </section>
  );
}
