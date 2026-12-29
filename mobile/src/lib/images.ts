import type { ImageSourcePropType } from "react-native";

/** Mobile-sized copies of the website images, keyed by the paths used in the shared content. */
const IMAGES: Record<string, ImageSourcePropType> = {
  "/images/hero-gym.jpg": require("../../assets/images/hero-gym.jpg"),
  "/images/nutrition-hydration.jpg": require("../../assets/images/nutrition-hydration.jpg"),
  "/images/nutrition-nonveg.jpg": require("../../assets/images/nutrition-nonveg.jpg"),
  "/images/nutrition-veg.jpg": require("../../assets/images/nutrition-veg.jpg"),
  "/images/prog-advanced.jpg": require("../../assets/images/prog-advanced.jpg"),
  "/images/prog-general.jpg": require("../../assets/images/prog-general.jpg"),
  "/images/prog-gym.jpg": require("../../assets/images/prog-gym.jpg"),
  "/images/prog-home.jpg": require("../../assets/images/prog-home.jpg"),
  "/images/prog-intermediate.jpg": require("../../assets/images/prog-intermediate.jpg"),
  "/images/prog-mobility.jpg": require("../../assets/images/prog-mobility.jpg"),
  "/images/prog-strength.jpg": require("../../assets/images/prog-strength.jpg"),
};

export function contentImage(path: string): ImageSourcePropType | undefined {
  return IMAGES[path];
}
