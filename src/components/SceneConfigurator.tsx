"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useState } from "react";

/* =========================================================
   TYPES
========================================================= */

type ChairData = {
  id: number;
  position: [number, number, number];
  rotation: number;
  color: string;
};

/* =========================================================
   CONFIGURATION
========================================================= */

const COLORS = [
  {
    name: "Blanc",
    value: "#f3eee5",
  },
  {
    name: "Noir",
    value: "#171717",
  },
  {
    name: "Gris",
    value: "#666666",
  },
  {
    name: "Vert",
    value: "#68744d",
  },
  {
    name: "Bleu",
    value: "#315c91",
  },
  {
    name: "Orange",
    value: "#a86632",
  },
  {
    name: "Marron",
    value: "#75452a",
  },
];

/*
 * 12 positions.
 *
 * Y = -1.5 car notre modèle normalisé
 * fait environ 3 unités de hauteur.
 */
const INITIAL_CHAIRS: ChairData[] = [
  {
    id: 1,
    position: [-5.5, -1.5, -3],
    rotation: 0.2,
    color: "#f3eee5",
  },
  {
    id: 2,
    position: [-2.8, -1.5, -3],
    rotation: -0.1,
    color: "#171717",
  },
  {
    id: 3,
    position: [0, -1.5, -3],
    rotation: 0.1,
    color: "#68744d",
  },
  {
    id: 4,
    position: [2.8, -1.5, -3],
    rotation: -0.2,
    color: "#315c91",
  },

  {
    id: 5,
    position: [5.5, -1.5, -3],
    rotation: 0.15,
    color: "#a86632",
  },

  {
    id: 6,
    position: [-5.5, -1.5, 0],
    rotation: 0.1,
    color: "#171717",
  },
  {
    id: 7,
    position: [-2.8, -1.5, 0],
    rotation: -0.15,
    color: "#f3eee5",
  },
  {
    id: 8,
    position: [0, -1.5, 0],
    rotation: 0.2,
    color: "#75452a",
  },
  {
    id: 9,
    position: [2.8, -1.5, 0],
    rotation: -0.1,
    color: "#68744d",
  },
  {
    id: 10,
    position: [5.5, -1.5, 0],
    rotation: 0.15,
    color: "#f3eee5",
  },

  {
    id: 11,
    position: [-2.8, -1.5, 3],
    rotation: Math.PI,
    color: "#315c91",
  },
  {
    id: 12,
    position: [2.8, -1.5, 3],
    rotation: Math.PI,
    color: "#a86632",
  },
];

/* =========================================================
   CHAISE 3D
========================================================= */

function Chair({
  chair,
  selected,
  onSelect,
}: {
  chair: ChairData;
  selected: boolean;
  onSelect: () => void;
}) {
  const { scene } = useGLTF("/models/chair.glb");

  const model = useMemo(() => {
    /*
     * IMPORTANT :
     * On clone le modèle pour que chaque chaise
     * puisse avoir sa propre couleur.
     */
    const clone = scene.clone(true);

    /*
     * Clone également les matériaux.
     * Sinon changer la couleur d'une chaise
     * pourrait changer toutes les autres.
     */
    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        if (Array.isArray(object.material)) {
          object.material = object.material.map((material) =>
            material.clone()
          );
        } else {
          object.material = object.material.clone();
        }
      }
    });

    /*
     * Bounding box du modèle original.
     */
    const box = new THREE.Box3().setFromObject(clone);

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    box.getSize(size);
    box.getCenter(center);

    /*
     * Centre du modèle.
     */
    clone.position.sub(center);

    /*
     * Taille cible = 3 unités.
     */
    const maxDimension = Math.max(
      size.x,
      size.y,
      size.z
    );

    const scale = 3 / maxDimension;

    clone.scale.setScalar(scale);

    return clone;
  }, [scene]);

  /*
   * Application de la couleur.
   */
  useMemo(() => {
    model.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        const material = object.material;

        if (Array.isArray(material)) {
          material.forEach((mat) => {
            if ("color" in mat) {
              (mat as THREE.MeshStandardMaterial).color.set(
                chair.color
              );
            }
          });
        } else if ("color" in material) {
          (material as THREE.MeshStandardMaterial).color.set(
            chair.color
          );
        }
      }
    });
  }, [model, chair.color]);

  return (
    <group
      position={chair.position}
      rotation={[0, chair.rotation, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
    >
      <primitive object={model} />

      {/* Cercle sous la chaise sélectionnée */}
      {selected && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.02, 0]}
        >
          <ringGeometry args={[1.15, 1.3, 64]} />
          <meshBasicMaterial
            color="#3b82f6"
            transparent
            opacity={0.9}
          />
        </mesh>
      )}
    </group>
  );
}

/* =========================================================
   SOL
========================================================= */

function Floor() {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.52, 0]}
        receiveShadow
      >
        <planeGeometry args={[30, 25]} />

        <meshStandardMaterial
          color="#d8d3ca"
          roughness={0.85}
          metalness={0}
        />
      </mesh>

      {/* Grille très légère */}
      <gridHelper
        args={[30, 30]}
        position={[0, -1.5, 0]}
      />
    </group>
  );
}

/* =========================================================
   SCENE
========================================================= */

function Scene({
  chairs,
  selectedId,
  onSelect,
}: {
  chairs: ChairData[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  return (
    <>
      {/* Lumière générale */}
      <ambientLight intensity={1.8} />

      {/* Lumière principale */}
      <directionalLight
        position={[5, 10, 5]}
        intensity={2.5}
      />

      {/* Lumière secondaire */}
      <directionalLight
        position={[-5, 6, -5]}
        intensity={1}
      />

      <Floor />

      {chairs.map((chair) => (
        <Chair
          key={chair.id}
          chair={chair}
          selected={selectedId === chair.id}
          onSelect={() => onSelect(chair.id)}
        />
      ))}

      {/* Navigation souris */}
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={25}
        target={[0, 0, 0]}
      />
    </>
  );
}

/* =========================================================
   INTERFACE
========================================================= */

export default function Page() {
  const [chairs, setChairs] =
    useState<ChairData[]>(INITIAL_CHAIRS);

  const [selectedId, setSelectedId] =
    useState<number | null>(1);

  const selectedChair = chairs.find(
    (chair) => chair.id === selectedId
  );

  /* -------------------------------------------------------
     Changer la couleur
  ------------------------------------------------------- */

  function changeColor(color: string) {
    if (selectedId === null) return;

    setChairs((current) =>
      current.map((chair) =>
        chair.id === selectedId
          ? {
              ...chair,
              color,
            }
          : chair
      )
    );
  }

  /* -------------------------------------------------------
     Rotation
  ------------------------------------------------------- */

  function rotateChair(amount: number) {
    if (selectedId === null) return;

    setChairs((current) =>
      current.map((chair) =>
        chair.id === selectedId
          ? {
              ...chair,
              rotation: chair.rotation + amount,
            }
          : chair
      )
    );
  }

  /* -------------------------------------------------------
     Reset
  ------------------------------------------------------- */

  function resetScene() {
    setChairs(INITIAL_CHAIRS);
    setSelectedId(1);
  }

  return (
    <main
      style={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#e8e5df",
        position: "relative",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* ==================================================
          3D
      ================================================== */}

      <Canvas
        shadows
        camera={{
          position: [10, 8, 12],
          fov: 45,
          near: 0.1,
          far: 100,
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        <Scene
          chairs={chairs}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </Canvas>

      {/* ==================================================
          HEADER
      ================================================== */}

      <div
        style={{
          position: "absolute",
          top: 24,
          left: 28,
          display: "flex",
          alignItems: "center",
          gap: 18,
          background: "rgba(15, 18, 22, 0.92)",
          color: "white",
          padding: "14px 22px",
          borderRadius: 14,
          backdropFilter: "blur(15px)",
        }}
      >
        <strong
          style={{
            fontSize: 24,
          }}
        >
          Nubi
        </strong>

        <span
          style={{
            opacity: 0.7,
            fontSize: 14,
          }}
        >
          Configurez votre espace
        </span>
      </div>

      {/* ==================================================
          PANNEAU GAUCHE
      ================================================== */}

      <aside
        style={{
          position: "absolute",
          left: 24,
          top: 100,
          width: 260,
          maxHeight: "calc(100vh - 130px)",
          background: "rgba(12, 16, 21, 0.94)",
          color: "white",
          borderRadius: 18,
          padding: 18,
          backdropFilter: "blur(18px)",
          overflowY: "auto",
          boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
        }}
      >
        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            marginBottom: 14,
          }}
        >
          Chaises
        </div>

        {/* Liste des chaises */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {chairs.map((chair) => (
            <button
              key={chair.id}
              onClick={() => setSelectedId(chair.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                padding: "11px 12px",
                borderRadius: 10,
                border:
                  selectedId === chair.id
                    ? "2px solid #3b82f6"
                    : "1px solid rgba(255,255,255,0.1)",
                background:
                  selectedId === chair.id
                    ? "rgba(59,130,246,0.15)"
                    : "rgba(255,255,255,0.04)",
                color: "white",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: chair.color,
                  border:
                    "1px solid rgba(255,255,255,0.35)",
                  flexShrink: 0,
                }}
              />

              <span>
                Chaise {chair.id}
              </span>
            </button>
          ))}
        </div>

        {/* ==================================================
            COULEURS
        ================================================== */}

        <div
          style={{
            marginTop: 24,
            paddingTop: 18,
            borderTop:
              "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 14,
            }}
          >
            Couleur
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            {COLORS.map((color) => (
              <button
                key={color.value}
                title={color.name}
                onClick={() =>
                  changeColor(color.value)
                }
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  border:
                    selectedChair?.color ===
                    color.value
                      ? "3px solid white"
                      : "2px solid rgba(255,255,255,0.2)",
                  background: color.value,
                  cursor: "pointer",
                  boxShadow:
                    selectedChair?.color ===
                    color.value
                      ? "0 0 0 2px #3b82f6"
                      : "none",
                }}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* ==================================================
          PANNEAU DROIT
      ================================================== */}

      {selectedChair && (
        <aside
          style={{
            position: "absolute",
            right: 24,
            top: 100,
            width: 250,
            background: "rgba(12, 16, 21, 0.94)",
            color: "white",
            borderRadius: 18,
            padding: 20,
            backdropFilter: "blur(18px)",
            boxShadow:
              "0 20px 50px rgba(0,0,0,0.2)",
          }}
        >
          <div
            style={{
              fontSize: 17,
              fontWeight: 700,
              marginBottom: 18,
            }}
          >
            Chaise sélectionnée
          </div>

          <div
            style={{
              fontSize: 14,
              opacity: 0.65,
              marginBottom: 6,
            }}
          >
            ID
          </div>

          <div
            style={{
              marginBottom: 20,
            }}
          >
            chair_{String(selectedChair.id).padStart(
              2,
              "0"
            )}
          </div>

          {/* Rotation */}
          <div
            style={{
              fontSize: 14,
              opacity: 0.65,
              marginBottom: 8,
            }}
          >
            Rotation
          </div>

          <div
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 20,
            }}
          >
            <button
              onClick={() => rotateChair(-Math.PI / 4)}
              style={controlButtonStyle}
            >
              ↺
            </button>

            <button
              onClick={() => rotateChair(Math.PI / 4)}
              style={controlButtonStyle}
            >
              ↻
            </button>
          </div>

          {/* Position */}
          <div
            style={{
              fontSize: 14,
              opacity: 0.65,
              marginBottom: 8,
            }}
          >
            Position
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(3, 1fr)",
              gap: 6,
              marginBottom: 20,
            }}
          >
            <div style={valueBox}>
              X{" "}
              {selectedChair.position[0].toFixed(1)}
            </div>

            <div style={valueBox}>
              Y{" "}
              {selectedChair.position[1].toFixed(1)}
            </div>

            <div style={valueBox}>
              Z{" "}
              {selectedChair.position[2].toFixed(1)}
            </div>
          </div>

          {/* Couleur actuelle */}
          <div
            style={{
              fontSize: 14,
              opacity: 0.65,
              marginBottom: 8,
            }}
          >
            Couleur actuelle
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background:
                  selectedChair.color,
                border:
                  "2px solid rgba(255,255,255,0.5)",
              }}
            />

            <span>
              {COLORS.find(
                (c) =>
                  c.value === selectedChair.color
              )?.name ?? "Personnalisée"}
            </span>
          </div>
        </aside>
      )}

      {/* ==================================================
          BAS DROITE
      ================================================== */}

      <div
        style={{
          position: "absolute",
          right: 24,
          bottom: 24,
          display: "flex",
          gap: 8,
        }}
      >
        <button
          onClick={resetScene}
          style={{
            padding: "12px 18px",
            border: "none",
            borderRadius: 10,
            background: "rgba(12,16,21,0.94)",
            color: "white",
            cursor: "pointer",
          }}
        >
          Réinitialiser
        </button>
      </div>

      {/* ==================================================
          AIDE
      ================================================== */}

      <div
        style={{
          position: "absolute",
          bottom: 24,
          left: 24,
          padding: "12px 16px",
          background: "rgba(12,16,21,0.9)",
          color: "white",
          borderRadius: 10,
          fontSize: 13,
          opacity: 0.9,
        }}
      >
        Cliquez sur une chaise · Molette pour zoomer ·
        Glissez pour tourner
      </div>
    </main>
  );
}

/* =========================================================
   STYLES
========================================================= */

const controlButtonStyle = {
  flex: 1,
  height: 42,
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 9,
  background: "rgba(255,255,255,0.06)",
  color: "white",
  fontSize: 20,
  cursor: "pointer",
};

const valueBox = {
  padding: "8px 4px",
  background: "rgba(255,255,255,0.05)",
  borderRadius: 6,
  textAlign: "center" as const,
  fontSize: 11,
};

useGLTF.preload("/models/chair.glb");