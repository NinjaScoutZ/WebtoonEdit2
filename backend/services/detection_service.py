import os
import numpy as np
import cv2
import onnxruntime as ort
from typing import List, Dict, Optional
import time

class DetectionService:
    def __init__(self):
        self.model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'detector.onnx')
        self.session = None
        self._load_model()

    def _load_model(self):
        if os.path.exists(self.model_path):
            try:
                # Use CPU for now as browser version might not have CUDA setup easily
                self.session = ort.InferenceSession(self.model_path, providers=['CPUExecutionProvider'])
                print(f"Loaded detection model from {self.model_path}")
            except Exception as e:
                print(f"Failed to load detection model: {e}")
        else:
            print(f"Model not found at {self.model_path}")

    def detect(self, image_path: str, conf_threshold: float = 0.25) -> List[Dict]:
        """
        Detect text balloons in an image.
        Returns a list of dicts with 'bbox', 'confidence', 'class_id'.
        """
        if not self.session:
            return []

        # Load image
        if isinstance(image_path, str):
            image = cv2.imread(image_path)
        else:
            image = image_path # Assume numpy array

        if image is None:
            return []

        original_h, original_w = image.shape[:2]

        # Preprocess
        input_size = 640
        image_resized = cv2.resize(image, (input_size, input_size))
        image_data = image_resized.transpose(2, 0, 1) # HWC -> CHW
        image_data = np.expand_dims(image_data, axis=0).astype(np.float32)
        image_data /= 255.0

        # Inference
        input_name = self.session.get_inputs()[0].name
        outputs = self.session.run(None, {input_name: image_data})
        
        # Postprocess (YOLOv8/v5 output format usually: [Batch, Class+Box, Anchors])
        # This specific model output format needs to be handled correctly.
        # Assuming standard YOLO format [1, 8400, 85] or similar
        
        # NOTE: The ogkalu/comic-text-and-bubble-detector output shape is likely [1, 6, 8400] (xywh + 2 classes)
        # Class 0: text, Class 1: bubble (or vice versa, usually text is 0)
        
        output = outputs[0][0] # Remove batch dim -> [Dimensions, Anchors] if transposed, check shape
        
        # Transpose if needed: [8400, 6]
        if output.shape[0] < output.shape[1]:
            output = output.transpose()
            
        boxes = []
        confidences = []
        class_ids = []
        
        # Detection threshold
        # conf_threshold passed as argument
        iou_threshold = 0.45
        
        # Extract boxes
        # Format: x_center, y_center, w, h, class_probs...
        
        # Check actual output shape from model to be sure
        # For this specific model (ogkalu), it usually outputs xywh + confidence per class
        
        rows = output.shape[0]
        
        for i in range(rows):
            # First 4 are box coordinates
            box_data = output[i]
            x, y, w, h = box_data[:4]
            
            # Remaining are class scores
            scores = box_data[4:]
            class_id = np.argmax(scores)
            confidence = scores[class_id]
            
            if confidence > conf_threshold:
                # Convert to top-left corner
                x1 = int((x - w/2) * original_w / input_size)
                y1 = int((y - h/2) * original_h / input_size)
                x2 = int((x + w/2) * original_w / input_size)
                y2 = int((y + h/2) * original_h / input_size)
                
                boxes.append([x1, y1, x2 - x1, y2 - y1]) # box for NMS (x, y, w, h)
                confidences.append(float(confidence))
                class_ids.append(class_id)

        # Apply NMS
        indices = cv2.dnn.NMSBoxes(boxes, confidences, conf_threshold, iou_threshold)
        
        results = []
        if len(indices) > 0:
            for i in indices.flatten():
                x, y, w, h = boxes[i]
                results.append({
                    "id": str(i),
                    "bbox": [x, y, x+w, y+h], # x1, y1, x2, y2
                    "confidence": confidences[i],
                    "class": "text" if class_ids[i] == 0 else "bubble"
                })
                
        return results

# Singleton instance
detection_service = DetectionService()
