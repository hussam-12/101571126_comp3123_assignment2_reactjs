import { useState } from "react";
import { User } from "lucide-react";
import { getImageUrl } from "../api/axiosClient";
export default function Avatar({ src, alt = "Employee", size = 44 }) {
  const [failed, setFailed] = useState(false);
  const fullSrc = getImageUrl(src);
  if (!fullSrc || failed) return <div className="avatar-placeholder" style={{ width: size, height: size }} aria-label={alt} title="No profile picture"><User size={Math.round(size * 0.5)} /></div>;
  return <img src={fullSrc} alt={alt} className="avatar-img" style={{ width: size, height: size }} onError={() => setFailed(true)} />;
}
