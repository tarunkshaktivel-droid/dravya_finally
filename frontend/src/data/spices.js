import masalaBoxOpenImg from "../assets/images/south_indian_masala_dabba_1797081238806.jpg";
import masalaBoxClosedImg from "../assets/images/south_indian_masala_dabba_closed_1797081998354.jpg";
import blackPepperImg from "../assets/images/spice_black_pepper_1797081239257.jpg";
import greenCardamomImg from "../assets/images/spice_green_cardamom_1797081239954.jpg";
import blackCardamomImg from "../assets/images/spice_black_cardamom_1797081241253.jpg";
import tejpataImg from "../assets/images/spice_tejpata_1797081242742.jpg";
import kalaJeeraImg from "../assets/images/spice_kala_jeera_1797081243196.jpg";
import turmericImg from "../assets/images/spice_turmeric_1797081244155.jpg";
import longPepperImg from "../assets/images/spice_long_pepper_1797081243534.jpg";

export { masalaBoxOpenImg, masalaBoxClosedImg };

export const spices = [
  {
    id: "black-pepper",
    name: "Black Pepper",
    botanical: "Piper nigrum",
    sanskritName: "Maricha",
    hindiName: "Kali Mirch",
    tamilName: "Milagu",
    alsoKnownAs: "Kali Mirch · Gol Mirch · Maricha",
    regionTag: "Malabar Coast · Western Ghats",
    aromaNotes: "Sharp woody bite, piney warmth, clean piperine heat",
    ayurvedicRasa: "Katu (Pungent) · Ushna (Warming)",
    imageUrl: blackPepperImg,
    origin:
      "Native to the Malabar Coast of Kerala and cultivated widely across the moist tropical slopes of the Western Ghats in Kerala, Karnataka, and Tamil Nadu.",
    importance:
      "Celebrated historically as the King of Spices, black pepper shaped ancient maritime spice routes and remains an essential daily culinary spice and natural preservative.",
    characteristics: [
      "Sun-dried unripe berries that wrinkle and darken to deep charcoal-brown",
      "Distinctive pungency driven primarily by the alkaloid piperine",
      "Deeply wrinkled pericarp, distinguishing it from smooth white peppercorns",
    ],
    uses: [
      "Everyday tempering, rasam, soups, and regional curries",
      "Whole-spice base for garam masala and artisanal spice blends",
      "Pickles, marinades, and traditional herbal decoctions",
    ],
  },
  {
    id: "green-cardamom",
    name: "Green Cardamom",
    botanical: "Elettaria cardamomum",
    sanskritName: "Ela",
    hindiName: "Chhoti Elaichi",
    tamilName: "Elakkai",
    alsoKnownAs: "Choti Elaichi · Elakkai · Ela",
    regionTag: "Western Ghats · Idukki & Coorg",
    aromaNotes: "Floral eucalyptus, bright citrus lift, camphoraceous sweetness",
    ayurvedicRasa: "Madhura & Katu · Sheeta (Cooling)",
    imageUrl: greenCardamomImg,
    origin:
      "Native to the misty evergreen rainforests of the Western Ghats across Kerala, Karnataka, and Tamil Nadu, especially the Cardamom Hills of Idukki.",
    importance:
      "Known as the Queen of Spices, green cardamom is one of India's highest-value hill crops, prized equally in festive sweets, beverages, and savoury biryanis.",
    characteristics: [
      "Small, three-sided oblong pale-green pods housing dark aromatic seeds",
      "Intensely sweet, floral, and camphoraceous aroma rich in volatile oils",
      "Kept whole inside pods until grinding to preserve essential oils",
    ],
    uses: [
      "Masala chai, filter coffee infusions, kheer, and payasam",
      "Biryani, pulao, and fragrant Mughlai gravies",
      "Traditional sweets, mithai, and natural mouth fresheners",
    ],
  },
  {
    id: "black-cardamom",
    name: "Black Cardamom",
    botanical: "Amomum subulatum",
    sanskritName: "Brihat Ela",
    hindiName: "Badi Elaichi",
    tamilName: "Periya Elakkai",
    alsoKnownAs: "Badi Elaichi · Kali Elaichi · Brihat Ela",
    regionTag: "Eastern Himalayas · Sikkim & Darjeeling",
    aromaNotes: "Resinous hearth smoke, cool menthol undertone, deep woody warmth",
    ayurvedicRasa: "Katu & Tikta · Ushna (Warming)",
    imageUrl: blackCardamomImg,
    origin:
      "Cultivated in the cool, shaded valleys of the Eastern Himalayas—including Sikkim and the Darjeeling hills—where pods are traditionally cured over open wood fires.",
    importance:
      "Provides an irreplaceable smoky depth to slow-cooked North Indian dishes. Because of its bold resinous character, it is never substituted for green cardamom in desserts.",
    characteristics: [
      "Large, dark brown, coarsely ridged oval pods",
      "Distinctive campfire-smoky and mildly camphor-like fragrance from fire drying",
      "Pods are lightly bruised before cooking and discarded prior to serving",
    ],
    uses: [
      "Slow-simmered dals, rajma, and hearty winter stews",
      "Hyderabadi and Awadhi biryanis and meat curries",
      "Foundational warm spice in traditional garam masala",
    ],
  },
  {
    id: "tejpata",
    name: "Bay Leaf (Tejpata)",
    botanical: "Cinnamomum tamala",
    sanskritName: "Tamalapatra",
    hindiName: "Tej Patta",
    tamilName: "Biriyani Ilai",
    alsoKnownAs: "Indian Bay Leaf · Tej Patta · Tamalapatra",
    regionTag: "Himalayan Foothills · Northeast India",
    aromaNotes: "Clove-warm cassia bark, subtle peppery balsam, dry forest leaf",
    ayurvedicRasa: "Katu & Madhura · Ushna (Warming)",
    imageUrl: tejpataImg,
    origin:
      "Grown across the Himalayan foothills, Uttarakhand, and Northeast India. Botanically a cinnamon-family leaf, distinct from Mediterranean bay laurel (Laurus nobilis).",
    importance:
      "Confers a gentle cinnamon-clove warmth to Indian rice and lentil dishes. Visual identification prevents frequent confusion with Mediterranean bay leaves.",
    characteristics: [
      "Olive-brown dried leaves featuring three prominent parallel longitudinal veins",
      "Warm, sweet-spicy fragrance closer to cassia and clove than European bay",
      "Infused whole in hot ghee or oil and removed before plating",
    ],
    uses: [
      "Fragrant tempering for pulao, biryani, and khichdi",
      "Lentil dals, chole, and slow-cooked vegetable gravies",
      "Regional panch phoron and North-East spice preparations",
    ],
  },
  {
    id: "kala-jeera",
    name: "Kala Jeera",
    botanical: "Bunium persicum",
    sanskritName: "Krishna Jiraka",
    hindiName: "Shahi Jeera",
    tamilName: "Shahi Seeragam",
    alsoKnownAs: "Shahi Jeera · Kashmiri Black Cumin",
    regionTag: "Western Himalayas · Kashmir & Himachal",
    aromaNotes: "Refined earthy anise, toasted nutty sweetness, gentle peppery finish",
    ayurvedicRasa: "Katu & Tikta · Deepana (Digestive)",
    imageUrl: kalaJeeraImg,
    origin:
      "A high-altitude wild and cultivated seed spice thriving in the dry temperate valleys of Kashmir, Himachal Pradesh, and Ladakh.",
    importance:
      "A delicate, prized cousin of regular cumin integral to Kashmiri Wazwan and Mughlai cuisine. Often confused visually with common cumin or nigella (kalonji).",
    characteristics: [
      "Slender, dark brown, slightly curved seeds finer than ordinary cumin",
      "Refined, nutty, slightly sweet aroma that blooms rapidly in warm ghee",
      "Narrow ridges and dark hue help separate it from lighter jeera and matte black kalonji",
    ],
    uses: [
      "Kashmiri yakhni, rogan josh, and saffron rice",
      "Artisanal naan, breads, and royal Mughlai kormas",
      "Finishing tadka where subtle warmth is preferred over sharp cumin",
    ],
  },
  {
    id: "turmeric",
    name: "Turmeric",
    botanical: "Curcuma longa",
    sanskritName: "Haridra",
    hindiName: "Haldi",
    tamilName: "Manjal",
    alsoKnownAs: "Haldi · Manjal · Haridra",
    regionTag: "Deccan & South India · Telangana & Tamil Nadu",
    aromaNotes: "Warm earthy rhizome, mild ginger-mustard zest, rich ochre hue",
    ayurvedicRasa: "Tikta & Katu · Ushna (Balancing)",
    imageUrl: turmericImg,
    origin:
      "Domesticated on the Indian subcontinent for millennia, with major growing belts in Erode (Tamil Nadu), Nizamabad (Telangana), Sangli (Maharashtra), and Andhra Pradesh.",
    importance:
      "Indispensable as both a culinary cornerstone and a vibrant natural pigment rich in curcumin, deeply woven into Indian cooking, Ayurveda, and cultural traditions.",
    characteristics: [
      "Knobbly cylindrical rhizomes with tan skin and brilliant orange-gold interior",
      "Cured, boiled, and dried fingers exhibit an unmistakable saffron-yellow hue",
      "Earthy, slightly bitter, warm peppery flavour profile",
    ],
    uses: [
      "Daily base spice in curries, dals, sambar, and stir-fries",
      "Golden milk (haldi doodh), pickles, and spiced rice",
      "Natural culinary colouring and traditional wellness formulations",
    ],
  },
  {
    id: "long-pepper",
    name: "Long Pepper",
    botanical: "Piper longum",
    sanskritName: "Pippali",
    hindiName: "Pipli",
    tamilName: "Thippili",
    alsoKnownAs: "Pippali · Thippili · Pipli",
    regionTag: "Western Ghats · Assam & Northeast",
    aromaNotes: "Complex sweet-hot warmth, nutmeg-cinnamon nuance, lingering pungency",
    ayurvedicRasa: "Katu · Anushna (Rejuvenating)",
    imageUrl: longPepperImg,
    origin:
      "Indigenous to the humid forests of the Indo-Malayan region, cultivated across Assam, Northeast India, and the lower slopes of the Western Ghats.",
    importance:
      "Pre-dates round black pepper in classical Indian culinary and Ayurvedic texts, prized for a multi-layered heat that starts sharp and finishes subtly sweet.",
    characteristics: [
      "Elongated, catkin-like cylindrical spikes of tightly fused tiny berries",
      "Textured dark-brown surface resembling a miniature pine cone",
      "Complex warmth blending peppery heat with hints of cardamom and nutmeg",
    ],
    uses: [
      "Traditional South Indian rasam, pickles, and spice powders",
      "Slow-braised stews, nihari, and heritage spice masalas",
      "Classical Ayurvedic Trikatu blends and herbal infusions",
    ],
  },
];

export const projectMeta = {
  department: "Department of Artificial Intelligence & Machine Learning, BTI",
  model: "MobileNetV2 (Transfer Learning)",
  inputSpec: "224 × 224 RGB · Normalised [0, 1]",
  datasetSplit: "80% Training · 20% Validation",
  team: ["Prajwal R", "S Sneha", "Tarun K S", "Yashodha M H"],
  guide: "Mrs. Dhivya R, Assistant Professor, Dept. of AI & ML, BTI",
};

export function getSpice(id) {
  return spices.find((spice) => spice.id === id) ?? null;
}
