#!/usr/bin/env python3
"""
AntiRender Demo Script
Creates a sample transformation to show the concept
"""

import numpy as np
from PIL import Image, ImageDraw, ImageFont
import os

def create_demo_render():
    """Create a fake glossy architectural render for demo purposes"""
    # Create a bright, glossy render
    width, height = 800, 600
    
    # Start with bright blue sky
    img = Image.new('RGB', (width, height), (135, 206, 250))  # Sky blue
    draw = ImageDraw.Draw(img)
    
    # Add some buildings (rectangles)
    # Modern glass building
    draw.rectangle([100, 200, 300, 500], fill=(240, 248, 255), outline=(200, 220, 240), width=3)
    
    # Add windows (bright reflective)
    for y in range(220, 480, 40):
        for x in range(120, 280, 30):
            draw.rectangle([x, y, x+20, y+25], fill=(135, 206, 250))  # Reflective blue
    
    # Second building
    draw.rectangle([350, 150, 550, 500], fill=(255, 250, 240), outline=(220, 215, 205), width=3)
    
    # Add perfect green grass
    draw.rectangle([0, 500, width, height], fill=(34, 139, 34))
    
    # Add some perfect trees
    for x in [80, 600, 700]:
        draw.ellipse([x-30, 450, x+30, 510], fill=(50, 205, 50))
        draw.rectangle([x-5, 510, x+5, 550], fill=(139, 69, 19))
    
    # Add perfect people (simple stick figures)
    for x in [200, 400, 600]:
        # Head
        draw.ellipse([x-5, 480, x+5, 490], fill=(255, 220, 177))
        # Body
        draw.line([x, 490, x, 520], fill=(255, 0, 0), width=3)
        # Arms
        draw.line([x-10, 500, x+10, 500], fill=(255, 0, 0), width=2)
        # Legs
        draw.line([x, 520, x-8, 540], fill=(0, 0, 255), width=2)
        draw.line([x, 520, x+8, 540], fill=(0, 0, 255), width=2)
    
    # Add some perfect cars
    draw.rectangle([250, 520, 320, 545], fill=(255, 0, 0))  # Red car
    draw.ellipse([260, 540, 275, 555], fill=(0, 0, 0))  # Wheel
    draw.ellipse([305, 540, 320, 555], fill=(0, 0, 0))  # Wheel
    
    return img

def main():
    """Create demo images and show before/after"""
    print("🏢 Creating demo architectural render...")
    
    # Create demo render
    demo_img = create_demo_render()
    demo_path = "demo_glossy_render.jpg"
    demo_img.save(demo_path, quality=95)
    print(f"✨ Saved glossy demo: {demo_path}")
    
    # Transform it
    from antirender import AntiRenderer
    antirenderer = AntiRenderer()
    
    print("\n💀 Applying reality check...")
    reality_img = antirenderer.transform_image(demo_img)
    reality_path = "demo_reality_check.jpg"
    reality_img.save(reality_path, quality=85)
    print(f"💀 Saved reality check: {reality_path}")
    
    print("\n📊 Comparison:")
    print(f"Original: {demo_path} - Perfect marketing render")
    print(f"Reality:  {reality_path} - Tuesday afternoon truth")
    
    # Create side-by-side comparison
    comparison = Image.new('RGB', (demo_img.width * 2 + 20, demo_img.height + 60))
    comparison.paste(demo_img, (0, 30))
    comparison.paste(reality_img, (demo_img.width + 20, 30))
    
    draw = ImageDraw.Draw(comparison)
    try:
        # Try to load a font, fall back to default if not available
        font = ImageFont.load_default()
        draw.text((10, 5), "✨ MARKETING FANTASY", font=font, fill=(255, 255, 255))
        draw.text((demo_img.width + 30, 5), "💀 TUESDAY REALITY", font=font, fill=(255, 255, 255))
    except:
        draw.text((10, 5), "✨ MARKETING FANTASY", fill=(255, 255, 255))
        draw.text((demo_img.width + 30, 5), "💀 TUESDAY REALITY", fill=(255, 255, 255))
    
    comparison_path = "antirender_comparison.jpg"
    comparison.save(comparison_path, quality=90)
    print(f"🎯 Saved comparison: {comparison_path}")
    
    print("\n🎉 Demo complete! Files created:")
    print(f"  - {demo_path}")
    print(f"  - {reality_path}")
    print(f"  - {comparison_path}")

if __name__ == "__main__":
    main()