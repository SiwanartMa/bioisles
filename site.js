// 可選填姓名與個人 LinkedIn 網址。
const profile = { name: "", linkedin: "" };
const skills = [
  [
    "pipelines",
    "Pipelines",
    "分析流程與自動化",
    "#e76825",
    "M4 6h9v5M11 9l2 2 2-2M13 15v3h7M4 3h4v6H4zM17 15h4v6h-4zM3 14h5v6H3zM8 17h2",
  ],
  [
    "databases",
    "Databases",
    "資料庫設計與版本管理",
    "#247bdb",
    "M3 6a9 3.5 0 1 0 18 0a9 3.5 0 1 0-18 0M3 6v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0",
  ],
  [
    "cleaning",
    "Data Harmonisation",
    "資料清理與跨來源整合 · Data Cleaning & Harmonisation",
    "#079775",
    "M3 6h3c5 0 6 12 12 12h3M18 15l3 3-3 3M3 18h3c5 0 6-12 12-12h3M18 3l3 3-3 3",
  ],
  [
    "aws",
    "AWS Cloud",
    "雲端運算與資源規劃",
    "#d78304",
    "M7 19a5 5 0 1 1 0-10 6 6 0 0 1 12 1 4.5 4.5 0 0 1-1 9Z",
  ],
  [
    "single-cell",
    "Single-cell RNA-seq",
    "單細胞 RNA 定序分析",
    "#8e52ca",
    "M11 4a8.5 8.5 0 1 0 9 9M14 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  ],
  [
    "spatial",
    "Spatial Transcriptomics",
    "空間轉錄體分析",
    "#e55077",
    "M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5",
  ],
].map(([id, name, description, color, path]) => ({ id, name, description, color, path }));
