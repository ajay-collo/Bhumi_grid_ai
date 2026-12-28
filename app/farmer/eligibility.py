def scheme_eligibility(details: dict) -> dict:
    land_area = details["land_area_hectares"]
    eligible_pm_kisan = land_area <= 2.0
    eligible_namo = details["receives_pm_kisan"]
    eligible_crop_insurance = land_area > 0
    eligible_solar_pump = details["has_water_source"]

    return {
        "pm_kisan": {
            "name_en": "PM-Kisan Samman Nidhi",
            "name_mr": "पीएम-किसान सन्मान निधी",
            "eligible": eligible_pm_kisan,
            "reason_en": (
                "Landholding is 2 hectares or less."
                if eligible_pm_kisan
                else "Landholding is greater than 2 hectares."
            ),
            "reason_mr": (
                "जमीनधारणा २ हेक्टर किंवा त्यापेक्षा कमी आहे."
                if eligible_pm_kisan
                else "जमीनधारणा २ हेक्टरपेक्षा जास्त आहे."
            ),
        },
        "namo_shetkari": {
            "name_en": "Namo Shetkari Mahasanman Nidhi",
            "name_mr": "नमो शेतकरी महासन्मान निधी",
            "eligible": eligible_namo,
            "reason_en": (
                "You receive PM-Kisan; Maharashtra scheme eligibility is assumed."
                if eligible_namo
                else "Receiving PM-Kisan is required for this check."
            ),
            "reason_mr": (
                "आपण पीएम-किसानचा लाभ घेत असल्याने महाराष्ट्र योजनेसाठी पात्र."
                if eligible_namo
                else "या तपासणीसाठी पीएम-किसानचा लाभ मिळणे आवश्यक आहे."
            ),
        },
        "crop_insurance": {
            "name_en": "₹1 Crop Insurance Scheme",
            "name_mr": "₹१ पीक विमा योजना",
            "eligible": eligible_crop_insurance,
            "reason_en": (
                "A positive landholding was provided."
                if eligible_crop_insurance
                else "A registered landholding is required."
            ),
            "reason_mr": (
                "सकारात्मक जमीनधारणा नोंदवली आहे."
                if eligible_crop_insurance
                else "नोंदणीकृत जमीनधारणा आवश्यक आहे."
            ),
        },
        "solar_farm_pump": {
            "name_en": "Solar Farm Pump Scheme",
            "name_mr": "सौर कृषी पंप योजना",
            "eligible": eligible_solar_pump,
            "reason_en": (
                "A water source is available."
                if eligible_solar_pump
                else "A water source is required for this check."
            ),
            "reason_mr": (
                "पाण्याचा स्रोत उपलब्ध आहे."
                if eligible_solar_pump
                else "या तपासणीसाठी पाण्याचा स्रोत आवश्यक आहे."
            ),
        },
    }
