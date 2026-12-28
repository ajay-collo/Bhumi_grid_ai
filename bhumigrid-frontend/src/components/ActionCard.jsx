import React, { useState } from "react";
import ActionCard from "./ActionCard";
import { FileText, Edit3, MapPin, Scan } from "lucide-react";

export default function Dashboard({ onStartKiosk, onOpenModal }) {
  // ७/१२ बटणावर क्लिक झाल्यावर काय घडायचे ते फंक्शन
  const handleCardClick = (cardType) => {
    console.log(`Clicked on: ${cardType}`);
    
    if (cardType === "712") {
      // ७/१२ साठी किओस्क चॅट उघडा किंवा संबंधित मोडल ओपन करा
      if (typeof onStartKiosk === "function") {
        onStartKiosk("712");
      } else if (typeof onOpenModal === "function") {
        onOpenModal("712");
      } else {
        alert("७/१२ सेवा निवडली आहे! (7/12 Selected)");
      }
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 p-6">
      {/* 1. ७/१२ व ८-अ उतारा (Saffron / Orange Card) */}
      <ActionCard
        icon={FileText}
        color="saffron"
        title="७/१२ व ८-अ उतारा"
        subLabel="7/12 & 8A Extract"
        description="मालकी हक्क, पीक नोंदी व डिजिटल स्वाक्षरी तपासा."
        onClick={() => handleCardClick("712")} // 👈 हे फंक्शन पास करणे गरजेचे आहे!
      />

      {/* 2. ई-फेरफार व नोंदणी */}
      <ActionCard
        icon={Edit3}
        color="field"
        title="ई-फेरफार व नोंदणी"
        subLabel="E-Ferfar & Mutation"
        description="वारसा व मालकी हस्तांतरण नोंदी ऑनलाइन अद्ययावत करा."
        onClick={() => handleCardClick("ferfar")}
      />

      {/* 3. भू-नकाशा */}
      <ActionCard
        icon={MapPin}
        color="sky2"
        title="भू-नकाशा"
        subLabel="Bhu-Naksha / Cadastral Map"
        description="तुमच्या जमिनीच्या सीमा व सर्व्हे नकाशा पहा."
        onClick={() => handleCardClick("naksha")}
      />

      {/* 4. दस्तऐवज OCR स्कॅनर */}
      <ActionCard
        icon={Scan}
        color="plum"
        title="दस्तऐवज OCR स्कॅनर"
        subLabel="Document Scanner"
        description="कागदी कागदपत्र स्कॅन करून मजकूर मिळवा."
        onClick={() => handleCardClick("ocr")}
      />
    </div>
  );
}