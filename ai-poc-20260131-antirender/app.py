#!/usr/bin/env python3
"""
AntiRender Web Interface
Upload glossy renders, get back cold reality
"""

import streamlit as st
from PIL import Image
import io
import base64
from antirender import AntiRenderer

# Configure page
st.set_page_config(
    page_title="AntiRender - Reality Check",
    page_icon="🏢",
    layout="wide"
)

# Custom CSS for dramatic effect
st.markdown("""
<style>
.main-header {
    text-align: center;
    padding: 2rem 0;
    color: #2c3e50;
}
.subtitle {
    text-align: center;
    color: #7f8c8d;
    font-style: italic;
    margin-bottom: 2rem;
}
.reality-warning {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 1rem;
    border-radius: 10px;
    color: white;
    margin: 1rem 0;
}
</style>
""", unsafe_allow_html=True)

def main():
    st.markdown('<h1 class="main-header">🏢 AntiRender</h1>', unsafe_allow_html=True)
    st.markdown('<p class="subtitle">Transform glossy architectural renders into depressing Tuesday afternoon reality</p>', unsafe_allow_html=True)
    
    # Warning box
    st.markdown("""
    <div class="reality-warning">
    ⚠️ <strong>Warning:</strong> This tool removes architectural marketing BS and reveals cold, honest reality.
    No sunshine. No happy families. Just what it'll actually look like.
    </div>
    """, unsafe_allow_html=True)
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.subheader("📸 Upload Your Glossy Render")
        uploaded_file = st.file_uploader(
            "Choose an image...",
            type=['png', 'jpg', 'jpeg'],
            help="Upload that perfect architectural rendering you want reality-checked"
        )
        
        if uploaded_file is not None:
            # Display original
            original_image = Image.open(uploaded_file)
            st.image(original_image, caption="✨ Original (Marketing Fantasy)", use_column_width=True)
            
            # Show image stats
            st.info(f"📊 Image: {original_image.size[0]}×{original_image.size[1]} pixels")
    
    with col2:
        if uploaded_file is not None:
            st.subheader("💀 Reality Check Result")
            
            with st.spinner("🔧 Removing shine, adding reality..."):
                # Create AntiRenderer instance
                antirenderer = AntiRenderer()
                
                # Convert uploaded file to image
                img_bytes = uploaded_file.getvalue()
                temp_image = Image.open(io.BytesIO(img_bytes))
                
                # Process with AntiRenderer
                result_image = antirenderer.transform_image(temp_image)
                
                # Display result
                st.image(result_image, caption="💀 Reality Check (Tuesday in November)", use_column_width=True)
                
                # Download button
                img_buffer = io.BytesIO()
                result_image.save(img_buffer, format='JPEG', quality=85, optimize=True)
                img_buffer.seek(0)
                
                st.download_button(
                    label="📥 Download Reality Check",
                    data=img_buffer.getvalue(),
                    file_name=f"reality_check_{uploaded_file.name}",
                    mime="image/jpeg"
                )
    
    # Explanation section
    st.markdown("---")
    st.subheader("🎯 What AntiRender Does")
    
    col1, col2, col3 = st.columns(3)
    
    with col1:
        st.markdown("""
        **🌈 Color Transformation**
        - Drains oversaturation
        - Mutes bright colors
        - Adds realistic tones
        """)
    
    with col2:
        st.markdown("""
        **☁️ Weather Reality**
        - Replaces perfect skies
        - Adds overcast conditions
        - Introduces subtle weather
        """)
    
    with col3:
        st.markdown("""
        **🏢 Surface Aging**
        - Adds wear and weathering
        - Reduces artificial perfection
        - Creates lived-in feel
        """)
    
    # Stats and info
    st.markdown("---")
    st.markdown("### 📈 Why This Went Viral")
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.metric("HackerNews Points", "1,625+", "🔥")
        st.metric("Comments", "399+", "💬")
        st.metric("Reddit Mentions", "Multiple Front Page", "📈")
    
    with col2:
        st.markdown("""
        **🎯 Impact:**
        - Critiques architectural marketing
        - Resonates with housing frustrations  
        - Perfect for meme culture
        - Actually useful for property decisions
        """)
    
    # Footer
    st.markdown("---")
    st.markdown("*Built by Zak - Turning architectural dreams into Tuesday reality since 2026*")

# Add transform_image method to AntiRenderer for web interface
def transform_image_web(self, img):
    """Transform PIL image without file I/O"""
    print("🏢 Processing uploaded image...")
    
    print("☁️ Adding overcast skies...")
    img = self.add_overcast_sky(img)
    
    print("🌧️ Adding weather effects...")
    img = self.add_weather_effects(img)
    
    print("🔧 Aging surfaces...")
    img = self.age_surfaces(img)
    
    print("👻 Removing life and energy...")
    img = self.remove_people(img)
    
    print("🎨 Draining color and optimism...")
    # Apply all the reality factors
    from PIL import ImageEnhance
    
    # Reduce saturation
    enhancer = ImageEnhance.Color(img)
    img = enhancer.enhance(self.reality_factors['saturation'])
    
    # Reduce brightness
    enhancer = ImageEnhance.Brightness(img)
    img = enhancer.enhance(self.reality_factors['brightness'])
    
    # Reduce contrast
    enhancer = ImageEnhance.Contrast(img)
    img = enhancer.enhance(self.reality_factors['contrast'])
    
    # Reduce sharpness
    enhancer = ImageEnhance.Sharpness(img)
    img = enhancer.enhance(self.reality_factors['sharpness'])
    
    return img

# Monkey patch the method
AntiRenderer.transform_image = transform_image_web

if __name__ == "__main__":
    main()