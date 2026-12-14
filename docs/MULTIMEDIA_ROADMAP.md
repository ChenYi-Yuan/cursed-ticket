# v2.0.0｜Cursed UI Engine 研究構想

僅做長期規劃，與第一代發布解耦。先保留可離線、鍵盤與觸控都能玩的現有版本作基準。

|領域|研究問題與檢驗|
|---|---|
|Computer Graphics、WebGL、GLSL Shader、GPU Particle System|相同場景下比較 Canvas 與 GPU 的幀時間、記憶體及低動態降級效果。|
|Physics Simulation、Procedural Animation|比較碰撞步進、角色動作與穩定落地的可重現性，追蹤輸入延遲。|
|Image Processing、Computer Vision、Gesture Recognition|先用授權離線素材量測辨識誤差。相機使用須另行授權，不以影像取代必要操作。|
|Audio DSP|量測包絡、峰值、排程抖動與互動回饋同步。|
|Multimodal Interaction|評估鍵盤、指標與可選手勢的等效玩法，分開呈現錯誤及負荷。|
|Reusable Physics-based UI|抽離可重用的物理介面、資源生命週期與公平性測試，驗證卸載後節點、事件及剛體釋放。|

本階段不導入 WebGL、攝影機、XR 或新的資料服務。