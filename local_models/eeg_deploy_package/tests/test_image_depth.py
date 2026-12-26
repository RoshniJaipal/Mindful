"""Synthetic image-depth regression tests; no patient data."""
import unittest
import cv2
import numpy as np
import eeg_inference

class ImageDepthTests(unittest.TestCase):
    def test_uint16_decodes_to_supported_depth(self):
        image = np.full((400, 600), 65535, dtype=np.uint16)
        ok, encoded = cv2.imencode(".png", image)
        self.assertTrue(ok)
        decoded = eeg_inference.read_image_bytes(encoded.tobytes())
        self.assertEqual(decoded.dtype, np.uint8)
        self.assertEqual(int(decoded[0, 0]), 255)

    def test_uint8_is_preserved(self):
        image = np.full((400, 600), 128, dtype=np.uint8)
        _, encoded = cv2.imencode(".png", image)
        np.testing.assert_array_equal(eeg_inference.read_image_bytes(encoded.tobytes()), image)
