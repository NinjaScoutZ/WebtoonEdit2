from PIL import Image, ImageDraw
import numpy as np
from typing import Tuple, Optional

class InpaintService:
    """Mock inpainting service - replace with actual inpainting model like LaMa or Stable Diffusion"""
    
    def inpaint(
        self,
        image_path: str,
        bbox: Tuple[int, int, int, int],
        output_path: str,
        method: str = "default"
    ) -> str:
        """
        Inpaint (remove text from) a region in the image
        
        Args:
            image_path: Path to input image
            bbox: Bounding box [x1, y1, x2, y2] to inpaint
            output_path: Path to save result
            method: Inpainting method to use
        
        Returns:
            Path to result image
        """
        # Load image
        with Image.open(image_path) as img:
            # Convert to RGB if necessary
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            result = img.copy()
            
            x1, y1, x2, y2 = bbox
            
            # Ensure valid coordinates
            width, height = img.size
            x1, y1 = max(0, x1), max(0, y1)
            x2, y2 = min(width, x2), min(height, y2)
            
            # Mock inpainting - fill with surrounding color
            # In real implementation, use AI model
            
            # Get the region to inpaint
            region_width = x2 - x1
            region_height = y2 - y1
            
            if region_width <= 0 or region_height <= 0:
                # Invalid bbox, just copy original
                result.save(output_path)
                return output_path
            
            # Sample colors from around the bbox
            sample_points = []
            
            # Sample from above
            if y1 > 5:
                for x in range(x1, x2, max(1, region_width // 5)):
                    sample_points.append(img.getpixel((min(x, width-1), y1 - 5)))
            
            # Sample from below
            if y2 < height - 5:
                for x in range(x1, x2, max(1, region_width // 5)):
                    sample_points.append(img.getpixel((min(x, width-1), y2 + 5)))
            
            # Sample from left
            if x1 > 5:
                for y in range(y1, y2, max(1, region_height // 5)):
                    sample_points.append(img.getpixel((x1 - 5, min(y, height-1))))
            
            # Sample from right
            if x2 < width - 5:
                for y in range(y1, y2, max(1, region_height // 5)):
                    sample_points.append(img.getpixel((x2 + 5, min(y, height-1))))
            
            # Calculate average color
            if sample_points:
                avg_color = tuple(int(sum(c[i] for c in sample_points) / len(sample_points)) for i in range(3))
            else:
                avg_color = (255, 255, 255)  # Default white
            
            # Create a gradient fill
            draw = ImageDraw.Draw(result)
            
            # Add some variation for more realistic look
            for y in range(y1, y2):
                for x in range(x1, x2):
                    # Add slight noise
                    noise = np.random.randint(-10, 10, 3)
                    pixel_color = tuple(max(0, min(255, avg_color[i] + noise[i])) for i in range(3))
                    result.putpixel((x, y), pixel_color)
            
            # Add a subtle border
            border_color = tuple(max(0, c - 20) for c in avg_color)
            draw.rectangle([x1, y1, x2, y2], outline=border_color, width=1)
            
            # Save result
            result.save(output_path)
        
        return output_path
