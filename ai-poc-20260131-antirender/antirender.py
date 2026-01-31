#!/usr/bin/env python3
"""
AntiRender: Remove the glossy shine from architectural renderings
Transform idealized renders into depressing Tuesday afternoon reality
"""

import argparse
from PIL import Image, ImageEnhance, ImageFilter, ImageOps
import numpy as np
import cv2
import random
import os

class AntiRenderer:
    """Transform glossy architectural renders into cold reality"""
    
    def __init__(self):
        self.reality_factors = {
            'saturation': 0.4,      # Drain color life
            'brightness': 0.75,     # Dim the optimism  
            'contrast': 0.8,        # Flatten the drama
            'sharpness': 0.9,       # Soften perfection
            'weather_intensity': 0.7 # Add gloom
        }
    
    def add_overcast_sky(self, img):
        """Replace perfect blue skies with depressing gray ones"""
        # Convert to numpy for easier processing
        img_array = np.array(img)
        
        # Detect sky areas (typically blue and bright)
        hsv = cv2.cvtColor(img_array, cv2.COLOR_RGB2HSV)
        
        # Define range for blue colors (sky detection)
        lower_blue = np.array([100, 50, 50])
        upper_blue = np.array([130, 255, 255])
        
        # Create mask for sky
        sky_mask = cv2.inRange(hsv, lower_blue, upper_blue)
        
        # Create overcast overlay
        gray_sky = np.array([180, 180, 185])  # Depressing gray
        
        # Apply gray overlay to sky areas
        for i in range(3):
            img_array[:,:,i] = np.where(sky_mask > 0, 
                                      gray_sky[i] * 0.8 + img_array[:,:,i] * 0.2,
                                      img_array[:,:,i])
        
        return Image.fromarray(img_array)
    
    def add_weather_effects(self, img):
        """Add subtle rain/overcast effects"""
        # Add slight blur for humidity/mist effect
        img = img.filter(ImageFilter.GaussianBlur(radius=0.3))
        
        # Random chance for rain effect (light gray overlay)
        if random.random() > 0.5:
            overlay = Image.new('RGBA', img.size, (200, 200, 205, 30))
            img = img.convert('RGBA')
            img = Image.alpha_composite(img, overlay).convert('RGB')
        
        return img
    
    def age_surfaces(self, img):
        """Add subtle wear and weathering to perfect surfaces"""
        # Add slight noise for texture/aging
        img_array = np.array(img)
        noise = np.random.normal(0, 8, img_array.shape)
        aged = np.clip(img_array + noise, 0, 255).astype(np.uint8)
        
        # Slightly darken corners (vignette effect)
        h, w = aged.shape[:2]
        center_x, center_y = w // 2, h // 2
        
        Y, X = np.ogrid[:h, :w]
        dist_from_center = np.sqrt((X - center_x)**2 + (Y - center_y)**2)
        max_dist = np.sqrt(center_x**2 + center_y**2)
        
        vignette = 1 - (dist_from_center / max_dist) * 0.3
        vignette = np.clip(vignette, 0.7, 1)
        
        for i in range(3):
            aged[:,:,i] = aged[:,:,i] * vignette
        
        return Image.fromarray(aged.astype(np.uint8))
    
    def remove_people(self, img):
        """Make spaces feel empty and lifeless (simplified approach)"""
        # This is a simplified version - in practice you'd use object detection
        # For now, we'll just add a subtle emptiness filter
        
        # Slightly desaturate warm tones (skin/clothing colors)
        img_array = np.array(img)
        hsv = cv2.cvtColor(img_array, cv2.COLOR_RGB2HSV)
        
        # Reduce saturation in warm color ranges
        warm_mask = (hsv[:,:,0] >= 0) & (hsv[:,:,0] <= 30)  # Reds/oranges
        hsv[warm_mask, 1] = hsv[warm_mask, 1] * 0.6
        
        return Image.fromarray(cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB))
    
    def transform(self, img_path, output_path=None):
        """Main transformation pipeline"""
        print(f"🏢 Loading render: {img_path}")
        img = Image.open(img_path).convert('RGB')
        
        print("☁️  Adding overcast skies...")
        img = self.add_overcast_sky(img)
        
        print("🌧️  Adding weather effects...")
        img = self.add_weather_effects(img)
        
        print("🔧 Aging surfaces...")
        img = self.age_surfaces(img)
        
        print("👻 Removing life and energy...")
        img = self.remove_people(img)
        
        print("🎨 Draining color and optimism...")
        # Reduce saturation (make colors dull)
        enhancer = ImageEnhance.Color(img)
        img = enhancer.enhance(self.reality_factors['saturation'])
        
        # Reduce brightness (dim the hope)
        enhancer = ImageEnhance.Brightness(img)
        img = enhancer.enhance(self.reality_factors['brightness'])
        
        # Reduce contrast (flatten drama)
        enhancer = ImageEnhance.Contrast(img)
        img = enhancer.enhance(self.reality_factors['contrast'])
        
        # Slightly reduce sharpness
        enhancer = ImageEnhance.Sharpness(img)
        img = enhancer.enhance(self.reality_factors['sharpness'])
        
        if output_path:
            img.save(output_path, quality=85, optimize=True)
            print(f"💀 Reality check saved: {output_path}")
        
        return img

def main():
    parser = argparse.ArgumentParser(description="AntiRender: Transform glossy renders into depressing reality")
    parser.add_argument("input", help="Input image path")
    parser.add_argument("--output", "-o", help="Output image path")
    parser.add_argument("--batch", "-b", help="Process all images in directory")
    
    args = parser.parse_args()
    
    antirenderer = AntiRenderer()
    
    if args.batch:
        # Batch process directory
        input_dir = args.input
        output_dir = args.output or f"{input_dir}_antirendered"
        
        os.makedirs(output_dir, exist_ok=True)
        
        for file in os.listdir(input_dir):
            if file.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp')):
                input_path = os.path.join(input_dir, file)
                output_path = os.path.join(output_dir, f"reality_{file}")
                antirenderer.transform(input_path, output_path)
    else:
        # Process single file
        output_path = args.output or f"reality_{os.path.basename(args.input)}"
        antirenderer.transform(args.input, output_path)

if __name__ == "__main__":
    main()