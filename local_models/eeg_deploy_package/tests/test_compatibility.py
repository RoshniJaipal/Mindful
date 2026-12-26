"""Synthetic image geometry checks. No participant data or clinical validation."""
import struct
import unittest
import cv2
import numpy as np
import eeg_inference as eeg

def waveform(width, rows):
    image = np.full((900, width), 255, np.uint8)
    for row in range(rows):
        x = np.arange(10, width-10)
        y = (45 + row*(800/rows) + 10*np.sin(2*np.pi*8*x/width)).astype(int)
        cv2.polylines(image, [np.column_stack((x,y)).astype(np.int32)], False, 0, 2)
    return image

class CompatibilityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        eeg.load()

    def test_native_width_rejected_even_when_working_copy_is_larger(self):
        image = waveform(460, 12)
        _, info, reasons = eeg.check_and_measure(image, 7, 30, 10, "bipolar")
        self.assertEqual(info["original_width_px"], 460)
        self.assertEqual(info["working_width_px"], eeg.PREP["work_width"])
        self.assertTrue(any("460 px wide" in reason for reason in reasons))

    def test_distinct_synthetic_rows(self):
        for rows in (6, 12):
            with self.subTest(rows=rows):
                _, info, _ = eeg.page_features(waveform(1500, rows), 10)
                self.assertEqual(info["valid_traces"], rows)
                if rows == 6:
                    self.assertIn("only 6 usable traces", info["reason"])

    def test_jpeg_exif_rotation(self):
        image = np.full((300, 900, 3), 255, np.uint8)
        _, jpg = cv2.imencode(".jpg", image)
        # EXIF TIFF IFD with orientation 6 (rotate clockwise).
        tiff = b"II" + struct.pack("<HIH", 42, 8, 1)
        tiff += struct.pack("<HHIHHI", 0x112, 3, 1, 6, 0, 0)
        exif = b"Exif\x00\x00" + tiff
        data = jpg.tobytes()
        data = data[:2] + b"\xff\xe1" + struct.pack(">H", len(exif)+2) + exif + data[2:]
        self.assertEqual(eeg.read_image_bytes(data).shape[:2], (900, 300))

    def test_invalid_bytes_rejected(self):
        self.assertIsNone(eeg.read_image_bytes(b""))
        self.assertIsNone(eeg.read_image_bytes(b"not an image"))
