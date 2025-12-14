// mobile/app/theme/README.md
# NodeLink Theme System

## 🎨 Global Gradient Background

The entire NodeLink app uses a consistent soft pastel pink-blue gradient:

- **Top**: Soft baby blue `#E7F0FF`
- **Bottom**: Warm pink `#F7E5EF`
- **Style**: Diagonal flow (Apple-inspired)

### Already Applied Globally ✅

The gradient is wrapped around the entire app in `App.js`, so **all screens automatically have this background**.

### Theme Colors

Import the theme for consistent colors:

```typescript
import theme from '../theme/colors';

// Use gradient colors
<LinearGradient colors={theme.gradient} ... />

// Use brand colors
<Text style={{ color: theme.primary }}>Hello</Text>

// Use text colors
<Text style={{ color: theme.text.primary }}>Title</Text>
<Text style={{ color: theme.text.secondary }}>Subtitle</Text>
```

### For Individual Screens (Optional)

If you need a screen without the gradient or want to override:

```typescript
import GradientBackground from '../components/GradientBackground';

export default function MyScreen() {
  return (
    <GradientBackground>
      <View style={{ padding: 20 }}>
        {/* Your content */}
      </View>
    </GradientBackground>
  );
}
```

### Theme Structure

```typescript
theme = {
  gradient: ['#E7F0FF', '#F7E5EF'],
  primary: '#3B82F6',      // Blue
  secondary: '#7B61FF',    // Purple
  accent: '#FF6AA3',       // Pink
  text: {
    primary: '#1a1a1a',
    secondary: '#666',
    tertiary: '#999',
    inverse: '#FFFFFF',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.98)',
    border: 'rgba(255, 255, 255, 0.5)',
  },
  wireGradient: ['#3B82F6', '#7B61FF', '#FF6AA3', '#FF9A3E', '#FFD44D'],
}
```

### Premium Design Principles

1. **Soft gradients** - Never harsh transitions
2. **Glassmorphism** - Semi-transparent cards with subtle borders
3. **Rounded corners** - 14px+ for modern feel
4. **Consistent spacing** - 20/24/28px padding
5. **Shadow depth** - Subtle iOS-style shadows
6. **Color hierarchy** - Primary actions in blue, secondary in purple

---

**The gradient creates a premium, cohesive aesthetic throughout NodeLink! 🚀**
