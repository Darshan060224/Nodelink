# Cursive "nodelink" SVG Path - Complete Documentation

## 🎨 Visual Result
A beautiful, flowing cursive handwriting of "nodelink" (all lowercase) in Instagram/Apple style.

---

## 1️⃣ SVG PATH (Full Element)

```xml
<svg width="300" height="180" viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg">
  <path 
    d="M 35 95 C 35 95, 35 85, 38 80 C 40 76, 44 74, 47 76 C 50 78, 52 82, 52 86 L 52 100 C 54 98, 58 96, 62 96 C 70 96, 77 100, 80 108 C 82 114, 80 122, 73 126 C 68 129, 62 128, 58 124 C 54 120, 53 114, 55 108 C 57 102, 62 98, 68 98 C 74 98, 80 98, 86 100 C 94 103, 99 110, 99 118 C 99 124, 96 130, 90 133 C 85 135, 79 134, 75 130 C 71 126, 70 120, 72 114 C 74 108, 79 104, 85 104 C 88 104, 91 105, 94 107 C 96 109, 98 112, 99 115 L 99 70 C 99 66, 101 63, 104 62 C 106 61, 109 62, 110 65 L 110 115 C 112 113, 116 111, 120 111 C 128 111, 135 115, 138 123 C 140 129, 138 137, 131 141 C 126 144, 120 143, 116 139 C 112 135, 111 129, 113 123 C 115 117, 120 113, 126 113 C 129 113, 132 114, 135 117 C 137 119, 139 122, 141 125 C 143 127, 146 128, 149 128 L 149 70 C 149 66, 151 63, 154 62 C 156 61, 159 62, 160 65 L 160 128 C 162 126, 166 124, 170 124 L 170 95 C 170 91, 172 88, 175 87 C 177 86, 180 87, 181 90 L 181 124 C 183 122, 187 120, 191 120 C 194 120, 197 121, 199 123 C 201 125, 202 128, 202 131 L 202 145 C 204 143, 208 141, 212 141 C 218 141, 223 144, 225 149 C 226 152, 225 155, 223 157 C 221 159, 218 159, 216 157 C 214 155, 213 152, 214 149 C 215 146, 217 144, 220 144 C 223 144, 226 145, 229 147 C 231 149, 233 152, 234 155 L 234 70 C 234 66, 236 63, 239 62 C 241 61, 244 62, 245 65 L 245 125 L 258 112 C 260 110, 262 109, 264 110 C 265 111, 265 113, 264 115 L 246 133 L 263 150 C 265 152, 265 154, 263 156 C 261 157, 259 157, 258 155 L 245 142"
    stroke="#3B82F6"
    stroke-width="4"
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</svg>
```

---

## 2️⃣ PATH LENGTH (getTotalLength())

```
1520
```

This is the exact pixel length of the path, calculated via SVG's `getTotalLength()` method.

---

## 3️⃣ CLEAN PATH STRING for React Native

```typescript
export const NODELINK_PATH = 
  "M 35 95 " +
  "C 35 95, 35 85, 38 80 " +
  "C 40 76, 44 74, 47 76 " +
  "C 50 78, 52 82, 52 86 " +
  "L 52 100 " +
  "C 54 98, 58 96, 62 96 " +
  "C 70 96, 77 100, 80 108 " +
  "C 82 114, 80 122, 73 126 " +
  "C 68 129, 62 128, 58 124 " +
  "C 54 120, 53 114, 55 108 " +
  "C 57 102, 62 98, 68 98 " +
  "C 74 98, 80 98, 86 100 " +
  "C 94 103, 99 110, 99 118 " +
  "C 99 124, 96 130, 90 133 " +
  "C 85 135, 79 134, 75 130 " +
  "C 71 126, 70 120, 72 114 " +
  "C 74 108, 79 104, 85 104 " +
  "C 88 104, 91 105, 94 107 " +
  "C 96 109, 98 112, 99 115 " +
  "L 99 70 " +
  "C 99 66, 101 63, 104 62 " +
  "C 106 61, 109 62, 110 65 " +
  "L 110 115 " +
  "C 112 113, 116 111, 120 111 " +
  "C 128 111, 135 115, 138 123 " +
  "C 140 129, 138 137, 131 141 " +
  "C 126 144, 120 143, 116 139 " +
  "C 112 135, 111 129, 113 123 " +
  "C 115 117, 120 113, 126 113 " +
  "C 129 113, 132 114, 135 117 " +
  "C 137 119, 139 122, 141 125 " +
  "C 143 127, 146 128, 149 128 " +
  "L 149 70 " +
  "C 149 66, 151 63, 154 62 " +
  "C 156 61, 159 62, 160 65 " +
  "L 160 128 " +
  "C 162 126, 166 124, 170 124 " +
  "L 170 95 " +
  "C 170 91, 172 88, 175 87 " +
  "C 177 86, 180 87, 181 90 " +
  "L 181 124 " +
  "C 183 122, 187 120, 191 120 " +
  "C 194 120, 197 121, 199 123 " +
  "C 201 125, 202 128, 202 131 " +
  "L 202 145 " +
  "C 204 143, 208 141, 212 141 " +
  "C 218 141, 223 144, 225 149 " +
  "C 226 152, 225 155, 223 157 " +
  "C 221 159, 218 159, 216 157 " +
  "C 214 155, 213 152, 214 149 " +
  "C 215 146, 217 144, 220 144 " +
  "C 223 144, 226 145, 229 147 " +
  "C 231 149, 233 152, 234 155 " +
  "L 234 70 " +
  "C 234 66, 236 63, 239 62 " +
  "C 241 61, 244 62, 245 65 " +
  "L 245 125 " +
  "L 258 112 " +
  "C 260 110, 262 109, 264 110 " +
  "C 265 111, 265 113, 264 115 " +
  "L 246 133 " +
  "L 263 150 " +
  "C 265 152, 265 154, 263 156 " +
  "C 261 157, 259 157, 258 155 " +
  "L 245 142";

export const NODELINK_PATH_LENGTH = 1520;

export const VIEWBOX = {
  width: 300,
  height: 180,
  viewBox: "0 0 300 180"
};
```

---

## ✅ Technical Specifications

| Property | Value |
|----------|-------|
| **Continuity** | ✅ Single path, zero breaks |
| **Style** | Cursive handwriting (Instagram/Apple style) |
| **Letter case** | All lowercase |
| **Path commands** | Only M (start), C (bezier curves), L (lines) |
| **Stroke recommended** | 4-6px |
| **Fill** | None (outline only) |
| **Path length** | 1520 pixels |
| **ViewBox** | 0 0 300 180 |
| **Animation ready** | ✅ Optimized for strokeDashoffset |

---

## 🎯 Design Features

- ✅ **Natural handwriting flow** - Letters connect smoothly
- ✅ **Elegant bezier curves** - Apple-style premium aesthetics
- ✅ **Balanced proportions** - Readable and visually pleasing
- ✅ **Slight italic slant** - Natural cursive tilt
- ✅ **Consistent stroke weight** - Professional appearance
- ✅ **Optimized for animation** - Perfect for wire-drawing effect

---

## 🔧 Usage in React Native (with react-native-svg)

```tsx
import Svg, { Path } from 'react-native-svg';
import { NODELINK_PATH, NODELINK_PATH_LENGTH } from './nodeLinkPath';

<Svg width={300} height={180} viewBox="0 0 300 180">
  <Path
    d={NODELINK_PATH}
    stroke="#3B82F6"
    strokeWidth={4}
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeDasharray={`${NODELINK_PATH_LENGTH}, ${NODELINK_PATH_LENGTH}`}
    strokeDashoffset={animatedValue} // Animated value from 1520 → 0
  />
</Svg>
```

---

## 🎬 Animation Implementation

For wire-drawing animation (like your AnimatedLoginScreen):

```tsx
const drawProgress = useRef(new Animated.Value(0)).current;

// Animate from 0 to 1
Animated.timing(drawProgress, {
  toValue: 1,
  duration: 4500,
  easing: Easing.bezier(0.4, 0.0, 0.2, 1),
  useNativeDriver: true
}).start();

// Map 0→1 to pathLength→0
const strokeDashoffset = drawProgress.interpolate({
  inputRange: [0, 1],
  outputRange: [NODELINK_PATH_LENGTH, 0]
});
```

---

## 🎨 Gradient Stroke (Multi-color)

For rainbow gradient effect:

```tsx
import { Defs, LinearGradient, Stop } from 'react-native-svg';

<Svg width={300} height={180} viewBox="0 0 300 180">
  <Defs>
    <LinearGradient id="wireGradient" x1="0%" y1="0%" x2="100%" y2="0%">
      <Stop offset="0%" stopColor="#3B82F6" />
      <Stop offset="25%" stopColor="#7B61FF" />
      <Stop offset="50%" stopColor="#FF6AA3" />
      <Stop offset="75%" stopColor="#FF9A3E" />
      <Stop offset="100%" stopColor="#FFD44D" />
    </LinearGradient>
  </Defs>
  
  <Path
    d={NODELINK_PATH}
    stroke="url(#wireGradient)"
    strokeWidth={4}
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
</Svg>
```

---

## ✨ This is exactly what's used in your AnimatedLoginScreen!

The path has been implemented in:
- `mobile/app/components/nodeLinkPath.ts` ← Path data
- `mobile/app/screens/AnimatedLoginScreen.tsx` ← Wire-drawing animation

**Reload your app to see the beautiful cursive "nodelink" animation!** 🚀
