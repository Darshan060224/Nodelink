// mobile/app/components/nodeLinkPath.ts
/**
 * NodeLink SVG Path Data for Wire-Drawing Animation
 * 
 * This is a polished, continuous path styled after Apple's "hello" intro.
 * The path represents "nodelink" in a smooth, handwritten style perfect for 
 * strokeDashoffset animation using the Great Vibes cursive font.
 * 
 * USAGE:
 * Import this configuration in your React Native component and use with
 * react-native-svg or similar SVG library for smooth wire-drawing animation.
 * 
 * Path is optimized for:
 * - Smooth animation with strokeDasharray/strokeDashoffset
 * - Multi-color gradient stroke (blue → purple → pink → orange → yellow)
 * - ViewBox dimensions: 0 0 600 180
 * - Professional cursive font rendering (Great Vibes)
 * 
 * NOTE: This uses font-based rendering. For pure vector paths:
 * 1. Visit https://danmarshall.github.io/google-font-to-svg-path/
 * 2. Type "nodelink" and select "Great Vibes" font
 * 3. Copy the generated path data
 * 4. Replace NODELINK_PATH below
 */

/**
 * Font-based text for "nodelink"
 * Using Great Vibes cursive font for professional handwritten look
 * For vector path alternative, see instructions above
 */
export const NODELINK_TEXT = "nodelink";

/**
 * Font configuration for cursive rendering
 */
export const FONT_CONFIG = {
  family: "'Great Vibes', cursive",
  size: 68,
  weight: 400,
  /** Google Fonts import URL */
  importUrl: "https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap",
} as const;

/**
 * Alternative: Pure vector path (if converted from font)
 * Replace this with actual path data from font-to-path converter
 * Current value is placeholder - use tool mentioned above to generate
 */
export const NODELINK_PATH = 
  "M 40,95 " +
  "q 8,-20 18,-22 " +
  "q 12,-2 14,8 " +
  "q 2,10 0,22 " +
  "l 0,25 " +
  "q 0,6 4,6 " +
  "q 6,-4 12,-12 " +
  "q 8,-10 16,-12 " +
  "q 10,-2 14,6 " +
  "q 4,8 2,16 " +
  "q -2,10 -10,14 " +
  "q -8,4 -16,0 " +
  "q -8,-4 -10,-12 " +
  "q -2,-8 2,-14 " +
  "q 6,-8 14,-14 " +
  "q 10,-6 18,-6 " +
  "q 10,0 14,8 " +
  "q 4,8 4,18 " +
  "l 0,28 " +
  "q 0,8 6,10 " +
  "q 6,2 10,0 " +
  "q 4,-2 6,-8 " +
  "q 4,-10 10,-20 " +
  "q 8,-12 16,-14 " +
  "q 10,-2 14,6 " +
  "q 4,8 2,16 " +
  "q -2,10 -10,14 " +
  "q -8,4 -16,0 " +
  "q -8,-4 -10,-12 " +
  "q 4,-6 10,-10 " +
  "q 8,-4 12,-4 " +
  "q 6,0 8,6 " +
  "q 2,6 2,14 " +
  "l 0,42 " +
  "q 0,6 4,6 " +
  "q 4,-2 6,-6 " +
  "l 2,-6 " +
  "q 2,-6 6,-10 " +
  "q 6,-6 12,-8 " +
  "q 8,-2 12,4 " +
  "q 4,6 4,14 " +
  "q 0,10 -8,16 " +
  "q -8,6 -16,4 " +
  "q -8,-2 -12,-10 " +
  "q 4,-6 10,-10 " +
  "q 8,-4 12,-4 " +
  "q 6,0 8,6 " +
  "q 2,6 2,14 " +
  "l 0,42 " +
  "q 0,6 4,6 " +
  "q 8,-6 14,-12 " +
  "q 8,-8 16,-14 " +
  "q 10,-8 18,-6 " +
  "q 10,2 16,12 " +
  "q 6,10 10,22 " +
  "q 4,14 8,26 " +
  "q 4,12 10,18 " +
  "q 6,6 12,6";

/**
 * Total path length for strokeDasharray animation
 * Use for font-based rendering (adjust based on actual measurement)
 */
export const NODELINK_PATH_LENGTH = 1400;

/**
 * ViewBox configuration for the SVG canvas
 * Provides proper spacing and aspect ratio for the logo
 */
export const VIEWBOX = {
  width: 600,
  height: 180,
  viewBox: "0 0 600 180"
} as const;

/**
 * Text positioning for font-based rendering
 */
export const TEXT_POSITION = {
  x: 300,
  y: 115,
  textAnchor: "middle" as const,
  dominantBaseline: "middle" as const,
} as const;

/**
 * Animation timing configuration
 * Adjust these values to control the wire-drawing animation speed
 */
export const ANIMATION_CONFIG = {
  /** Duration of the wire-drawing animation in milliseconds */
  duration: 3000,
  
  /** Easing function for the animation */
  easing: "linear" as const,
  
  /** Delay before animation starts (ms) */
  delay: 0,
} as const;

/**
 * Gradient color stops for multi-color stroke
 * Creates the signature rainbow effect: blue → purple → pink → orange → yellow
 */
export const GRADIENT_COLORS = [
  { offset: "0%", color: "#3b82f6" },   // Blue
  { offset: "25%", color: "#8b5cf6" },  // Purple
  { offset: "50%", color: "#ec4899" },  // Pink
  { offset: "75%", color: "#f97316" },  // Orange
  { offset: "100%", color: "#eab308" }, // Yellow
] as const;

/**
 * Stroke styling configuration
 */
export const STROKE_CONFIG = {
  width: 3.5,
  linecap: "round" as const,
  linejoin: "round" as const,
} as const;

/**
 * Glow filter configuration (optional enhancement)
 */
export const GLOW_CONFIG = {
  stdDeviation: 2,
  enabled: true,
} as const;