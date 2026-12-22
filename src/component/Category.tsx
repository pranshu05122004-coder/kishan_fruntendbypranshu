import { Suspense, lazy } from "react";

const Category3D = lazy(() => import("./Category3D"));

export default function Category() {
  return (
    <Suspense
      fallback={
        <div style={{
          minHeight: "420px",
          display: "grid",
          placeItems: "center",
          background: "#101820",
          color: "#ffffff",
          fontFamily: "Arial, sans-serif"
        }}>
          Loading 3D Racing Experience...
        </div>
      }
    >
      <Category3D />
    </Suspense>
  );
}
