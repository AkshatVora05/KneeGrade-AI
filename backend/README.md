---
title: KneeGrade
emoji: 🏥
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
---

# 🦴 KneeGrade FastAPI Backend

This is the production backend for the Knee Osteoarthritis (KOA) severity detection system, containerized and hosted on Hugging Face Spaces.

## 🚀 Features
* **Vision Transformer Backbone:** `vit_base_patch16_224` running custom classification head.
* **OpenCV Image Processing:** Dynamic resizing, center band crop `[75:175]`, CLAHE contrast enhancement.
* **Production FastAPI Layer:** Enforces robust file type constraints and strict size limits.
