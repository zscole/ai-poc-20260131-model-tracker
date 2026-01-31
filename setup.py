from setuptools import setup, find_packages

setup(
    name="ai-model-degradation-tracker",
    version="1.0.0",
    description="Track AI model performance degradation with statistical significance testing",
    author="Zak Scole",
    author_email="zak@example.com",
    packages=find_packages(),
    install_requires=[
        "numpy>=1.21.0",
        "matplotlib>=3.5.0", 
        "scipy>=1.7.0",
        "seaborn>=0.11.0"
    ],
    entry_points={
        'console_scripts': [
            'ai-tracker=tracker:main',
        ],
    },
    classifiers=[
        "Development Status :: 4 - Beta",
        "Intended Audience :: Developers",
        "License :: OSI Approved :: MIT License",
        "Programming Language :: Python :: 3",
        "Programming Language :: Python :: 3.8",
        "Programming Language :: Python :: 3.9",
        "Programming Language :: Python :: 3.10",
    ],
    python_requires=">=3.8",
)