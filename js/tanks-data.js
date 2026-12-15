/* ==========================================================================
   裝甲誌 · 主力戰車機體資料庫 — 核心檔案資料集（純 JavaScript ES6 模組）
   ========================================================================== */

export const TANKS = [
  {
    id: 'm1a2-sepv3',
    archiveCode: 'MBT-US-01',
    nameZh: 'M1A2 SEPv3 艾布蘭',
    nameEn: 'M1A2 SEPv3 Abrams',
    country: '美國',
    countryGroup: '美國',
    generation: '第三代半',
    generationRank: 3.5,
    year: 2020,
    firstServiceYear: 1980,
    manufacturer: '通用動力地面系統（GDLS）',
    image: './images/usa/m1a2_abrams.jpg',
    imageCaption: '美軍第1騎兵師所屬 M1A2 SEPv3 艾布蘭主力戰車實車機動演訓影像。',
    summary:
      '美軍現役地面裝甲核心，結合燃氣渦輪高機動底盤、貧鈾複合裝甲與最新數位化資料鏈，專為高強度裝甲決戰與聯合指管作戰設計。',
    history:
      '艾布蘭車系自 1980 年服役以來經歷多次系統進化。SEPv3（又稱 M1A2C）於 2020 年起大量換裝美軍裝甲旅級戰鬥隊（ABCT），重點強化發電機餘裕、抗簡易爆炸裝置裝甲套件、彈藥資料鏈（ADL）以及預留整合主動防禦系統（Trophy APS）的電力與結構介面。',
    designNotes:
      '維持四人編制與人工裝填，砲塔尾艙具備隔艙與防爆洩壓板設計，一旦主砲彈藥庫遭擊穿，爆炸能量會向上釋放以確保車組員存活。',
    weightTons: 66.8,
    crew: 4,
    dimensions: '長 9.77 m × 寬 3.66 m × 高 2.44 m',
    mainGun: 'M256 120mm L/44 滑膛砲',
    caliberMm: 120,
    autoloader: false,
    loadingType: '人工裝填（尾艙防爆隔艙）',
    ammoCount: '42 發',
    secondaryWeapons: 'CROWS-LP 12.7mm 遙控武器站、7.62mm M240 同軸與車長機槍',
    engine: 'Honeywell AGT1500 燃氣渦輪發動機',
    horsepower: 1500,
    powerToWeight: 22.5,
    maxSpeedKmh: 67,
    rangeKm: 426,
    armorType: '第三代含貧鈾層複合裝甲（NGAP）與反應裝甲套件介面',
    aps: '可掛載 Trophy HV 硬殺主動防禦系統',
    fcs: '雙軸穩定全數位火控、第三代前後視熱像儀、彈藥資料鏈（ADL）',
    variants: [
      'M1 / IPM1（105mm M68 早期基型）',
      'M1A1 / M1A1 AIM（升級 120mm 滑膛砲）',
      'M1A2 SEPv2 / SEPv3（數位化車際資訊系統與重裝甲強化）',
      'M1A2T（專為城市與海島防衛需求調校之外銷構型）'
    ],
    ratings: {
      firepower: 94,
      protection: 96,
      mobility: 84,
      electronics: 95,
      logistics: 74
    }
  },
  {
    id: 'leopard-2a7v',
    archiveCode: 'MBT-DE-01',
    nameZh: 'Leopard 2A7V 豹二型',
    nameEn: 'Leopard 2A7V',
    country: '德國',
    countryGroup: '德國',
    generation: '第三代半',
    generationRank: 3.5,
    year: 2021,
    firstServiceYear: 1979,
    manufacturer: 'KNDS Deutschland（原 Krauss-Maffei Wegmann）',
    image: './images/germany/leopard_2a7.jpg',
    imageCaption: '德國聯邦國防軍豹二主力戰車於野外演訓場展開高速機動。',
    summary:
      '歐洲大陸裝甲戰力的基準標竿，採用長倍徑 120mm L/55A1 高壓滑膛砲與楔形複合裝甲砲塔，兼顧遠距穿甲動能與全天候偵搜能力。',
    history:
      '豹二型最初於 1979 年服役，2A5 世代導入標誌性的砲塔前緣楔形附加裝甲以誘導並偏轉尾翼穩定脫殼穿甲彈。最新的 2A7V（「V」代表 Verbessert 強化型）於 2021 年起交付德軍，重新強化車體正面與底盤防雷結構並導入數位熱像系統。',
    designNotes:
      '採用 1,500 匹馬力 MTU 雙渦輪增壓柴油引擎，具備極佳的野戰維修性與燃油經濟性，並配合 L/55A1 高膛壓砲管提供更高砲口初速。',
    weightTons: 66.5,
    crew: 4,
    dimensions: '長 10.97 m × 寬 3.76 m × 高 3.03 m',
    mainGun: 'Rheinmetall Rh 120 L/55A1 120mm 滑膛砲',
    caliberMm: 120,
    autoloader: false,
    loadingType: '人工裝填（車體前部與砲塔尾艙分置）',
    ammoCount: '42 發',
    secondaryWeapons: '7.62mm MG3A1 同軸機槍、可選裝 FLW 200 遙控武器站',
    engine: 'MTU MB 873 Ka-501 12缸雙渦輪柴油引擎',
    horsepower: 1500,
    powerToWeight: 22.6,
    maxSpeedKmh: 63,
    rangeKm: 450,
    armorType: '多層複合裝甲搭配砲塔楔形模組化裝甲與強化底盤防雷板',
    aps: '2A7A1 衍生型整合 Trophy 主動防禦系統',
    fcs: 'EMES 15 砲手瞄具、PERI R17A3 車長週視熱像儀與獵-殲火控',
    variants: [
      'Leopard 2A4（方正砲塔經典構型，廣泛外銷多國）',
      'Leopard 2A5 / 2A6（楔形砲塔與換裝 L/55 長管砲）',
      'Leopard 2A7V（車體正面裝甲升級與輔助動力單元）',
      'Leopard 2A8（原廠標配 Trophy APS 與全數位架構）'
    ],
    ratings: {
      firepower: 96,
      protection: 94,
      mobility: 86,
      electronics: 93,
      logistics: 85
    }
  },
  {
    id: 'k2-black-panther',
    archiveCode: 'MBT-KR-01',
    nameZh: 'K2 黑豹',
    nameEn: 'K2 Black Panther',
    country: '韓國',
    countryGroup: '韓國',
    generation: '第三代半',
    generationRank: 3.5,
    year: 2014,
    firstServiceYear: 2014,
    manufacturer: '現代樂鐵（Hyundai Rotem）',
    image: './images/korea/k2_black_panther.jpg',
    imageCaption: '大韓民國陸軍第112機械化步兵營所屬 K2 黑豹戰車於冬季聯合演習行進間。',
    summary:
      '針對朝鮮半島山地與多河川地形研製的現代化戰車，整合 55 倍徑滑膛砲、尾艙自動裝彈機與液氣壓半主動懸吊系統。',
    history:
      '由韓國國防科學研究所（ADD）主導、現代樂鐵量產，旨在取代老舊的 M48 與輔助 K1 車系。K2 在 2014 年正式服役後，更因波蘭大規模採購並衍伸 K2PL 合作案而成為國際軍貿市場焦點。',
    designNotes:
      '半主動式臂上液氣壓懸吊（ISU）可讓車身前傾、後仰或側傾，大幅擴展在陡峭山坡上的主砲俯仰角，並可在潛渡深達 4.1 公尺河川時快速調整姿態。',
    weightTons: 55.0,
    crew: 3,
    dimensions: '長 10.80 m × 寬 3.60 m × 高 2.40 m',
    mainGun: 'CN08 120mm L/55 滑膛砲',
    caliberMm: 120,
    autoloader: true,
    loadingType: '砲塔尾艙式自動裝彈機（每分鐘約 10 發）',
    ammoCount: '40 發（尾艙待發彈 16 發）',
    secondaryWeapons: '12.7mm K6 重機槍、7.62mm 同軸機槍',
    engine: '1,500 hp 渦輪增壓柴油引擎（後期國產 HD Hyundai DV27K）',
    horsepower: 1500,
    powerToWeight: 27.3,
    maxSpeedKmh: 70,
    rangeKm: 450,
    armorType: 'POSCO 複合裝甲搭配爆破反應裝甲（ERA）與側裙模組',
    aps: '軟殺雷射預警干擾系統（VIRSS），K2PL 規劃整合硬殺 APS',
    fcs: '具毫米波雷達輔助之自動目標追蹤與獵-殲火控系統',
    variants: [
      'K2 批次一（德國 MTU 動力包）',
      'K2 批次二/三（國產柴油引擎與自動變速箱）',
      'K2PL（波蘭授權生產型，加強車體與砲塔附加裝甲）'
    ],
    ratings: {
      firepower: 95,
      protection: 88,
      mobility: 94,
      electronics: 94,
      logistics: 86
    }
  },
  {
    id: 'type-10',
    archiveCode: 'MBT-JP-01',
    nameZh: '10式戰車',
    nameEn: 'Type 10 (10式戦車)',
    country: '日本',
    countryGroup: '日本',
    generation: '第三代半',
    generationRank: 3.5,
    year: 2012,
    firstServiceYear: 2012,
    manufacturer: '三菱重工業（Mitsubishi Heavy Industries）',
    image: './images/japan/type_10.jpg',
    imageCaption: '日本陸上自衛隊富士學校所屬 10 式戰車於綜合火力演習場進行高速機動射擊展示。',
    summary:
      '為適應日本本土道路橋樑載重限制而打造的輕量化主力戰車，結合 C4I 戰場網路、無段變速傳動與模組化奈米晶體鋼裝甲。',
    history:
      '90 式戰車雖戰力強大但重達 50 噸，僅能主要部署於北海道。日本防衛省遂於 2000 年代開發 10 式戰車，標準戰鬥全重壓低至約 44 噸，使全國約 84% 橋樑皆可直接通行，大幅提升跨島嶼與本土機動投射彈性。',
    designNotes:
      '採用罕見的液壓機械無段變速（HMT）變速箱，使倒車極速與前進極速同為 70 km/h，適合利用地形掩體進行高頻率「打帶跑」反裝甲伏擊。',
    weightTons: 44.0,
    crew: 3,
    dimensions: '長 9.42 m × 寬 3.24 m × 高 2.30 m',
    mainGun: '日本製鋼所 120mm L/44 滑膛砲（可發射高膛壓 10 式穿甲彈）',
    caliberMm: 120,
    autoloader: true,
    loadingType: '砲塔尾艙式自動裝彈機',
    ammoCount: '約 36–40 發（尾艙待發 14 發）',
    secondaryWeapons: '12.7mm M2 重機槍、74 式 7.62mm 同軸機槍',
    engine: 'V型8缸水冷四衝程渦輪柴油引擎',
    horsepower: 1200,
    powerToWeight: 27.3,
    maxSpeedKmh: 70,
    rangeKm: 440,
    armorType: '模組化複合裝甲與超高強度奈米晶體鋼，可依運輸需求拆裝配重',
    aps: '雷射偵測預警與自動煙幕施放連動系統',
    fcs: '10 式 C4I 指管通情網路與行進間高速目標鎖定火控',
    variants: [
      '基本構型（40 噸空裝運輸狀態）',
      '標準戰鬥構型（44 噸加掛基本模組裝甲）',
      '重裝甲防護構型（48 噸全模組化防禦狀態）'
    ],
    ratings: {
      firepower: 91,
      protection: 85,
      mobility: 96,
      electronics: 95,
      logistics: 90
    }
  },
  {
    id: 'merkava-mk4m',
    archiveCode: 'MBT-IL-01',
    nameZh: 'Merkava Mk.4M 梅卡瓦四型',
    nameEn: 'Merkava Mk.4M Windbreaker',
    country: '以色列',
    countryGroup: '以色列',
    generation: '第三代半',
    generationRank: 3.5,
    year: 2004,
    firstServiceYear: 2004,
    manufacturer: '以色列國防部戰車與裝甲車輛管理局（MANTAK）',
    image: './images/israel/merkava_mk4.jpg',
    imageCaption: '配備「戰利品」主動防禦系統與頂部防無人機格柵之以色列梅卡瓦四型戰車。',
    summary:
      '將乘員生存率置於最高設計順位，首創動力包前置充當額外護盾，並實戰驗證「戰利品（Trophy）」硬殺主動防禦系統的攔截效能。',
    history:
      '以色列建國初期長期面臨人口基數有限與多線高強度作戰壓力，因此在 1970 年代決定自製梅卡瓦車系。Mk.4M（M 代表 Meil Ruach，即 Trophy 系統）自 2009 年起陸續在實戰中多次成功攔截反戰車飛彈與火箭彈。',
    designNotes:
      '車尾設有雙開式艙門，除了快速補充彈藥外，在緊急情況下可騰出後方彈艙空間載運傷兵或數名步兵。最新衍生的 Barak（Mk.4 Barak）更導入頭盔顯示系統與 AI 輔助威脅感知。',
    weightTons: 65.0,
    crew: 4,
    dimensions: '長 9.04 m × 寬 3.72 m × 高 2.66 m',
    mainGun: 'IMI MG253 120mm L/44 滑膛砲',
    caliberMm: 120,
    autoloader: false,
    loadingType: '人工輔助半自動轉輪供彈（10 發電控待發架）',
    ammoCount: '48 發',
    secondaryWeapons: '12.7mm 同軸機槍、7.62mm 機槍與車內遙控 60mm 迫擊砲',
    engine: 'GD883（MTU 883 授權生產）V12 柴油引擎',
    horsepower: 1500,
    powerToWeight: 23.1,
    maxSpeedKmh: 64,
    rangeKm: 500,
    armorType: '全模組化傾斜複合裝甲（前置發動機充當車體額外緩衝）',
    aps: '標配 Trophy（ASPRO-A）硬殺主動防禦系統',
    fcs: 'Knight Mk.4 數位火控系統（具備反低空直升機自動追蹤能力）',
    variants: [
      'Merkava Mk.4（基礎四代型）',
      'Merkava Mk.4M（整合 Trophy 主動防禦系統）',
      'Merkava Mk.4 Barak（第五代數位感測與 360 度透視頭盔系統）'
    ],
    ratings: {
      firepower: 91,
      protection: 97,
      mobility: 82,
      electronics: 94,
      logistics: 83
    }
  },
  {
    id: 'leclerc',
    archiveCode: 'MBT-FR-01',
    nameZh: 'AMX-56 Leclerc 勒克萊爾',
    nameEn: 'AMX-56 Leclerc',
    country: '法國',
    countryGroup: '法國',
    generation: '第三代半',
    generationRank: 3.5,
    year: 1992,
    firstServiceYear: 1992,
    manufacturer: 'KNDS France（原 GIAT / Nexter）',
    image: './images/france/leclerc.jpg',
    imageCaption: '法國陸軍勒克萊爾主力戰車於沙塵演訓場進行高速機動作戰展示。',
    summary:
      '九〇年代即率先導入全數位車載匯流排與尾艙自動裝彈機的法系精銳，結合 52 倍徑長管砲與高推重比柴油動力，強調行進間高命中率。',
    history:
      '勒克萊爾是西方陣營最早捨棄傳統四人編制、改採三人乘員搭配自動化裝填的主力戰車。歷經多次航電升級後，目前的 Leclerc XLR 現代化方案進一步整合 SCORPION 協同作戰資訊網與強化近戰防護。',
    designNotes:
      '所配備的 Hyperbar 增壓系統讓引擎兼作輔助燃氣渦輪起動，提供極佳的低轉速扭力與瞬時加速性能，從靜止加速至 32 km/h 僅需約 5 秒。',
    weightTons: 57.4,
    crew: 3,
    dimensions: '長 9.87 m × 寬 3.71 m × 高 2.53 m',
    mainGun: 'CN120-26 120mm L/52 滑膛砲',
    caliberMm: 120,
    autoloader: true,
    loadingType: '砲塔尾艙式輸送帶自動裝彈機（每分鐘 10–12 發）',
    ammoCount: '40 發（尾艙待發彈 22 發）',
    secondaryWeapons: '12.7mm M2HB 同軸機槍、7.62mm 車頂機槍（XLR 型改為遙控站）',
    engine: 'SACM V8X-1500 Hyperbar 柴油引擎',
    horsepower: 1500,
    powerToWeight: 26.1,
    maxSpeedKmh: 72,
    rangeKm: 550,
    armorType: '鈦鋁合金與陶瓷複合模組裝甲搭配側面反應裝甲',
    aps: 'GALIX 多頻譜煙幕與近防干擾發射系統',
    fcs: 'FINDERS 戰場管理系統與 HL-60/HL-70 雙軸穩定觀瞄',
    variants: [
      'Leclerc Serie 1 / Serie 2（法軍早期量產批次）',
      'Leclerc Tropicalisé（阿聯酋沙漠氣候強化出口型）',
      'Leclerc XLR（SCORPION 數位網聯與遙控武器站延壽型）'
    ],
    ratings: {
      firepower: 93,
      protection: 87,
      mobility: 93,
      electronics: 91,
      logistics: 80
    }
  },
  {
    id: 'challenger-2',
    archiveCode: 'MBT-UK-01',
    nameZh: 'Challenger 2 挑戰者二型',
    nameEn: 'FV4034 Challenger 2',
    country: '英國',
    countryGroup: '英國',
    generation: '第三代',
    generationRank: 3,
    year: 1998,
    firstServiceYear: 1998,
    manufacturer: 'Vickers Defence Systems（現 BAE Systems）',
    image: './images/uk/challenger_2.jpg',
    imageCaption: '英國皇家裝甲兵團所屬挑戰者二型主力戰車披掛沙漠附加裝甲於伊拉克南部作戰。',
    summary:
      '以世界頂級抗彈防護「喬巴姆二代裝甲」著稱的英倫重裝堡壘，至今仍維持獨特的 120mm 線膛砲與分裝式彈藥傳統。',
    history:
      '雖然車體承襲挑戰者一型架構，但挑戰者二型更換了超過 95% 的全新設計零組件與新式砲塔，並於波士尼亞、伊拉克及近期東歐戰場展現極高生存力。英國現正推動將 148 輛改裝為換裝 120mm L/55A1 滑膛砲的 Challenger 3。',
    designNotes:
      'L30A1 線膛砲能發射英軍特有的碎甲彈（HESH），在破壞遠距離混凝土掩體與輕裝甲目標時具備特殊毀傷優勢，但反裝甲穿深發展空間不如滑膛砲。',
    weightTons: 64.0,
    crew: 4,
    dimensions: '長 11.50 m × 寬 3.52 m × 高 2.49 m',
    mainGun: 'L30A1 120mm L/55 線膛砲（分裝式彈藥）',
    caliberMm: 120,
    autoloader: false,
    loadingType: '人工裝填（彈頭與藥包分離儲放於裝甲彈箱）',
    ammoCount: '49 發',
    secondaryWeapons: 'L94A1 7.62mm 同軸鏈砲、L37A2 車頂機槍',
    engine: 'Perkins CV12-6A V12 雙渦輪柴油引擎',
    horsepower: 1200,
    powerToWeight: 18.8,
    maxSpeedKmh: 59,
    rangeKm: 450,
    armorType: '第二代喬巴姆（Dorchester）複合裝甲與戰區附加裝甲套件（TES）',
    aps: 'Challenger 3 升級計畫將導入 Trophy APS',
    fcs: 'GEC-Marconi 數位火控與 TOGS II 熱像系統',
    variants: [
      'Challenger 2（標準英軍與阿曼外銷構型）',
      'Challenger 2 TES Megatron（都市戰重型附加裝甲）',
      'Challenger 3（換裝 Rh 120 L/55A1 滑膛砲與全數位砲塔）'
    ],
    ratings: {
      firepower: 86,
      protection: 96,
      mobility: 76,
      electronics: 85,
      logistics: 81
    }
  },
  {
    id: 't90m',
    archiveCode: 'MBT-RU-01',
    nameZh: 'T-90M 突破型',
    nameEn: 'T-90M Proryv-3',
    country: '俄羅斯',
    countryGroup: '俄羅斯 / 蘇聯',
    generation: '第三代半',
    generationRank: 3.5,
    year: 2020,
    firstServiceYear: 1992,
    manufacturer: '烏拉爾機車車輛廠（Uralvagonzavod）',
    image: './images/russia/t90m.jpg',
    imageCaption: '俄軍現代化升級之 T-90M 突破型主力戰車，可見砲塔外覆化石（Relikt）反應裝甲與遙控機槍塔。',
    summary:
      '俄系傳統低矮輪廓架構的現代化集大成之作，全面換裝焊接新砲塔、化石（Relikt）反應裝甲與卡利納（Kalina）火控系統。',
    history:
      '基於 T-72B 大改演進而來的 T-90 車系，在「突破-3」（Proryv-3）改進專案中獲得徹底翻新。T-90M 針對早期俄系戰車備用彈藥存放於乘員艙易殉爆的弱點，將非待發彈移出至砲塔外側裝甲隔艙，並全面配發熱像觀瞄與空調。',
    designNotes:
      '維持轉盤式自動裝彈機與三人編制，雖然大幅壓低車高與全重至 48 噸級，但傳統傳動系統仍使倒車速度受限（約 4–5 km/h）。',
    weightTons: 48.0,
    crew: 3,
    dimensions: '長 9.53 m × 寬 3.78 m × 高 2.23 m',
    mainGun: '2A46M-5 125mm 滑膛砲（可發射 9M119M 砲射反戰車飛彈）',
    caliberMm: 125,
    autoloader: true,
    loadingType: '車底轉盤式自動裝彈機（22 發待發彈）',
    ammoCount: '40 發（其中 18 發移至外部尾艙）',
    secondaryWeapons: '12.7mm Kord 遙控防空機槍塔、7.62mm PKTM 同軸機槍',
    engine: 'V-92S2F V12 渦輪柴油引擎',
    horsepower: 1130,
    powerToWeight: 23.5,
    maxSpeedKmh: 70,
    rangeKm: 550,
    armorType: '焊接砲塔複合裝甲＋外掛 Relikt 爆破反應裝甲＋格柵網',
    aps: '雷射預警系統搭配多頻譜幹擾煙幕彈',
    fcs: 'Kalina 整合式火控與 Sosna-U 多通道熱像瞄準鏡',
    variants: [
      'T-90 / T-90A（鑄造/早期焊接砲塔與接觸-5 反應裝甲）',
      'T-90S / Bhishma（印度大規模裝備之外銷型）',
      'T-90M Proryv（全新焊接砲塔、Relikt 與 Kalina 火控）'
    ],
    ratings: {
      firepower: 90,
      protection: 89,
      mobility: 84,
      electronics: 86,
      logistics: 88
    }
  },
  {
    id: 't14-armata',
    archiveCode: 'MBT-RU-02',
    nameZh: 'T-14 阿瑪塔',
    nameEn: 'T-14 Armata',
    country: '俄羅斯',
    countryGroup: '俄羅斯 / 蘇聯',
    generation: '第四代',
    generationRank: 4,
    year: 2021,
    firstServiceYear: 2021,
    manufacturer: '烏拉爾機車車輛廠（Uralvagonzavod）',
    image: './images/russia/t14_armata.jpg',
    imageCaption: '莫斯科勝利日閱兵預演中行進的 T-14 阿瑪塔新一代主力戰車，展現無人遙控砲塔輪廓。',
    summary:
      '全球首款進入小批試行裝備的第四代概念主力戰車，採用完全無人遙控砲塔與前部獨立裝甲乘員艙，徹底顛覆傳統佈局。',
    history:
      '作為俄軍「阿瑪塔通用履帶平台」的核心車型，T-14 於 2015 年首次公開亮相。因成本高昂、引擎與電子元件供應鏈受限，目前僅維持小規模試驗與評估產量，但其無人砲塔設計對全球次世代戰車影響深遠。',
    designNotes:
      '三名乘員並排坐於車體最前方的獨立高強度裝甲膠囊艙內，與砲塔彈藥完全隔離；砲塔內裝設 2A82-1M 高壓滑膛砲與全自動供彈機構。',
    weightTons: 55.0,
    crew: 3,
    dimensions: '長 10.80 m × 寬 3.50 m × 高 3.30 m',
    mainGun: '2A82-1M 125mm 滑膛砲（預留 152mm 升級潛力）',
    caliberMm: 125,
    autoloader: true,
    loadingType: '無人砲塔全自動裝彈系統（32 發待發彈）',
    ammoCount: '45 發',
    secondaryWeapons: '12.7mm 遙控機槍站、7.62mm 同軸機槍',
    engine: '12N360（A-85-3A）X型12缸柴油引擎',
    horsepower: 1500,
    powerToWeight: 27.3,
    maxSpeedKmh: 75,
    rangeKm: 500,
    armorType: '獨立乘員裝甲艙＋Malachit（孔雀石）雙防反應裝甲',
    aps: 'Afganit（阿富汗石）相控陣雷達硬/軟殺主動防禦系統',
    fcs: 'AESA 雷達協同偵測、全景光電感測器與全遙控射控',
    variants: [
      'T-14 閱兵試行批次（125mm 無人砲塔）',
      'T-14 概念擴展案（規劃 152mm 2A83 主砲）',
      'T-15 重型步兵戰車（同阿瑪塔通用底盤）'
    ],
    ratings: {
      firepower: 95,
      protection: 95,
      mobility: 91,
      electronics: 92,
      logistics: 65
    }
  },
  {
    id: 'ztz-99a',
    archiveCode: 'MBT-CN-01',
    nameZh: 'ZTZ-99A',
    nameEn: 'Type 99A (ZTZ-99A)',
    country: '中國',
    countryGroup: '中國',
    generation: '第三代半',
    generationRank: 3.5,
    year: 2015,
    firstServiceYear: 2001,
    manufacturer: '中國兵器工業集團（內蒙古一機）',
    image: './images/china/ztz99.jpg',
    imageCaption: '中國人民解放軍 ZTZ-99A 主力戰車實車展示，可見數位迷彩塗裝與砲塔楔形複合反應裝甲。',
    summary:
      '融合俄系 125mm 自動裝彈機火砲與西方數位化資訊架構的重型主力戰車，配備 1,500 匹馬力高功率動力包與主動雷射壓制系統。',
    history:
      '由 99 式（ZTZ-99）大幅改良而來，99A 型於 2015 年勝利日閱兵首次完整公開。它大幅重新設計了砲塔外形、換裝一體化液力機械傳動動力包，並納入三軍戰場資訊終端以執行數位化聯合作戰。',
    designNotes:
      '車長艙蓋後方保留獨具特色的近距離主動雷射觀瞄干擾壓制裝置，可在偵測敵方雷射測距照射後自動轉向並致盲敵方光電瞄具。',
    weightTons: 55.0,
    crew: 3,
    dimensions: '長 10.92 m × 寬 3.50 m × 高 2.37 m',
    mainGun: 'ZPT-98 125mm L/50 滑膛砲',
    caliberMm: 125,
    autoloader: true,
    loadingType: '盤式自動裝彈機（22 發待發彈）',
    ammoCount: '41 發',
    secondaryWeapons: '12.7mm QJC-88 高射機槍、7.62mm 並列機槍',
    engine: '150HB-2 V12 渦輪增壓中冷柴油引擎',
    horsepower: 1500,
    powerToWeight: 27.3,
    maxSpeedKmh: 75,
    rangeKm: 500,
    armorType: 'FY-4 / FY-5 爆破反應裝甲搭配楔形複合主裝甲模組',
    aps: '主動雷射壓制干擾系統（JD-3 改良型）＋綜合告警',
    fcs: '車長週視熱像儀、獵-殲火控系統與戰場資訊網路終端',
    variants: [
      'ZTZ-99（早期一/二期改良型）',
      'ZTZ-99A（全新車體、1,500 hp 動力包與全數位架構）',
      'VT-4（外貿型重裝主力戰車）'
    ],
    ratings: {
      firepower: 93,
      protection: 90,
      mobility: 92,
      electronics: 90,
      logistics: 82
    }
  },
  {
    id: 'c1-ariete',
    archiveCode: 'MBT-IT-01',
    nameZh: 'C1 Ariete 公羊式',
    nameEn: 'C1 Ariete',
    country: '義大利',
    countryGroup: '義大利',
    generation: '第三代',
    generationRank: 3,
    year: 1995,
    firstServiceYear: 1995,
    manufacturer: 'Iveco-Oto Melara 財團（CIO）',
    image: './images/italy/c1_ariete.jpg',
    imageCaption: '義大利陸軍 C1 Ariete 公羊式主力戰車雙車編隊於丘陵泥濘訓練場機動行進。',
    summary:
      '義大利針對南歐丘陵與山地防禦需求自行研製的第三代主力戰車，採用 120mm L/44 滑膛砲，近期正透過 C2 AMV 計畫進行全面延壽升級。',
    history:
      '冷戰末期義大利為替換 M60A1 與 Leopard 1 而研發，自 1995 年至 2002 年共生產 200 輛。因早期經費與後冷戰裁軍影響，裝甲較輕且缺乏車長獨立熱像儀，現正分批升級至 1,500 hp 與數位砲塔的 Ariete C2（AMV）標準。',
    designNotes:
      '為了控制山區橋樑通行重量，C1 標準構型僅約 54 噸，具備掛載 PSO（維和附加裝甲）與 WAR（強化正面裝甲）兩套模組的能力。',
    weightTons: 54.0,
    crew: 4,
    dimensions: '長 9.67 m × 寬 3.61 m × 高 2.50 m',
    mainGun: 'OTO Melara 120mm L/44 滑膛砲',
    caliberMm: 120,
    autoloader: false,
    loadingType: '人工裝填（車體與砲塔隔艙儲彈）',
    ammoCount: '42 發',
    secondaryWeapons: '雙挺 7.62mm MG 42/59 機槍',
    engine: 'Iveco V12 MTCA 雙渦輪柴油引擎（AMV 升級 1,500 hp）',
    horsepower: 1270,
    powerToWeight: 23.5,
    maxSpeedKmh: 65,
    rangeKm: 550,
    armorType: '鋼與複合裝甲混合結構，可附加 WAR / PSO 裝甲套件',
    aps: 'RALM 雷射告警與煙幕彈發射器',
    fcs: 'TURMS 數位火控（AMV 升級雙軸穩定數位光電）',
    variants: [
      'C1 Ariete（標準型，1,270 hp）',
      'C1 Ariete PSO / WAR（伊拉克維和附加裝甲型）',
      'C2 Ariete AMV（1,500 hp 新引擎與數位化砲塔現代化型）'
    ],
    ratings: {
      firepower: 86,
      protection: 80,
      mobility: 84,
      electronics: 82,
      logistics: 84
    }
  },
  {
    id: 'leopard-1a5',
    archiveCode: 'MBT-DE-02',
    nameZh: 'Leopard 1A5 豹一型',
    nameEn: 'Leopard 1A5',
    country: '德國',
    countryGroup: '德國',
    generation: '第二代',
    generationRank: 2,
    year: 1987,
    firstServiceYear: 1965,
    manufacturer: 'Krauss-Maffei（現 KNDS）',
    image: './images/germany/leopard_1.jpg',
    imageCaption: '披掛野戰偽裝網與樹枝進行機動演練的德國 Leopard 1 主力戰車。',
    summary:
      '二次戰後「機動力優先於厚重裝甲」設計哲學的代表作，以優異的 105mm L7 精準火力與越野速度服役逾半世紀。',
    history:
      '1960 年代成型時，成型裝藥破甲彈（HEAT）一度被認為讓傳統均質鋼裝甲失去意義，因此西德選擇將資源押注於高速機動與先敵開火。1987 年的 1A5 改裝導入豹二型等級的 EMES 18 火控系統，使其夜間與遠距接戰能力大幅躍進。',
    designNotes:
      '全車重量僅 42 噸級，機動極為靈活且易於鐵路與橋樑運輸，至今仍在歐洲與南美多國執行二線防衛或外援支援作戰。',
    weightTons: 42.2,
    crew: 4,
    dimensions: '長 9.54 m × 寬 3.37 m × 高 2.70 m',
    mainGun: 'Royal Ordnance L7A3 105mm L/52 線膛砲',
    caliberMm: 105,
    autoloader: false,
    loadingType: '人工裝填',
    ammoCount: '55 發',
    secondaryWeapons: '雙挺 7.62mm MG3 機槍',
    engine: 'MTU MB 838 CaM 500 多燃料 V10 柴油引擎',
    horsepower: 830,
    powerToWeight: 19.7,
    maxSpeedKmh: 65,
    rangeKm: 600,
    armorType: '傾斜焊接均質鋼裝甲與鑄造砲塔（1A5 預留附加裝甲鎖點）',
    aps: '無（僅配煙幕彈發射器）',
    fcs: 'EMES 18 整合雷射測距與熱像瞄準系統',
    variants: [
      'Leopard 1A1A1（加裝 Blohm & Voss 砲塔附加裝甲）',
      'Leopard 1A5（換裝 EMES 18 電腦火控系統）',
      'C2 Mexas（加拿大外掛複合裝甲改良型）'
    ],
    ratings: {
      firepower: 72,
      protection: 58,
      mobility: 83,
      electronics: 74,
      logistics: 92
    }
  },
  {
    id: 'm60a3-patton',
    archiveCode: 'MBT-US-02',
    nameZh: 'M60A3 巴頓',
    nameEn: 'M60A3 Patton',
    country: '美國',
    countryGroup: '美國',
    generation: '第二代',
    generationRank: 2,
    year: 1978,
    firstServiceYear: 1960,
    manufacturer: '克萊斯勒防務部門（Chrysler Defense）',
    image: './images/usa/m60_patton.jpg',
    imageCaption: '塗裝北約三色迷彩之美國 M60A3 巴頓主力戰車保存實車全貌。',
    summary:
      '冷戰時期北約中堅骨幹，承襲巴頓車系高大寬敞車室與優異人機工程，後期 A3 構型搭載熱像儀與橫風感測電腦火控。',
    history:
      'M60 總產量超過 15,000 輛，曾是冷戰高峰期美軍與逾二十個盟國的主力裝甲骨幹。1978 年登場的 M60A3 TTS（熱像儀型）大幅縮短射擊反應時間，並在 1991 年波斯灣戰爭及中東多場戰役中投入實戰。',
    designNotes:
      '內部空間寬敞便於持續作戰與改裝升級，包含反應裝甲套件（如 Sabra / M60T）或現代化砲塔延壽專案，至今仍在多國現役部隊中服役。',
    weightTons: 52.6,
    crew: 4,
    dimensions: '長 9.44 m × 寬 3.63 m × 高 3.27 m',
    mainGun: 'M68 105mm L/52 線膛砲（配熱護套）',
    caliberMm: 105,
    autoloader: false,
    loadingType: '人工裝填',
    ammoCount: '63 發',
    secondaryWeapons: 'M85 12.7mm 車長塔機槍、M240 7.62mm 同軸機槍',
    engine: 'Continental AVDS-1790-2C 氣冷 V12 雙渦輪柴油引擎',
    horsepower: 750,
    powerToWeight: 14.3,
    maxSpeedKmh: 48,
    rangeKm: 480,
    armorType: '鑄造龜殼狀均質鋼砲塔與均質鋼車體',
    aps: '無（後期多國改裝案外掛 ERA 反應裝甲）',
    fcs: 'AN/VVG-2 紅寶石/Nd:YAG 雷射測距儀與 AN/VSG-2 熱像瞄具',
    variants: [
      'M60 / M60A1（長鼻型鑄造砲塔標準構型）',
      'M60A3 TTS（導入熱像儀與固態彈道電腦）',
      'CM-11 勇虎 / M60T Sabra（多國深度現代化衍生型）'
    ],
    ratings: {
      firepower: 71,
      protection: 65,
      mobility: 62,
      electronics: 72,
      logistics: 90
    }
  },
  {
    id: 't-55',
    archiveCode: 'MBT-SU-01',
    nameZh: 'T-55',
    nameEn: 'T-54 / T-55',
    country: '蘇聯 / 俄羅斯',
    countryGroup: '俄羅斯 / 蘇聯',
    generation: '第一代',
    generationRank: 1,
    year: 1958,
    firstServiceYear: 1948,
    manufacturer: '烏拉爾機車車輛廠（與多國特許工廠）',
    image: './images/russia/t55.jpg',
    imageCaption: '英國帝國戰爭博物館典藏之伊拉克軍涂裝 T-55 主力戰車實車。',
    summary:
      '人類軍事史上產量最高（連同衍生型突破 10 萬輛）的戰車，結構簡潔可靠且具備三防核生化防護，奠定現代主力戰車雛形。',
    history:
      'T-54/T-55 車系結合了 T-34 與 T-44 的實戰經驗，在戰後率先捨棄重型/中型坦克分類思維，以 36 噸級體型整合 100mm 主砲與 200mm 級正面砲塔裝甲。T-55 於 1958 年進一步移除砲塔裝填手防空機槍並加入 PAZ 核爆自動三防密封系統。',
    designNotes:
      '低矮半卵形鑄造砲塔大幅減小被彈面積，維修簡易且能在惡劣後勤環境下運作，自 1950 年代起參與了全球幾乎每一場重大地面衝突。',
    weightTons: 36.0,
    crew: 4,
    dimensions: '長 9.00 m × 寬 3.27 m × 高 2.40 m',
    mainGun: 'D-10T2S 100mm 線膛砲（雙軸穩定）',
    caliberMm: 100,
    autoloader: false,
    loadingType: '人工裝填',
    ammoCount: '43 發',
    secondaryWeapons: '7.62mm SGMT / PKT 同軸機槍',
    engine: 'V-55 V12 水冷柴油引擎',
    horsepower: 580,
    powerToWeight: 16.1,
    maxSpeedKmh: 50,
    rangeKm: 500,
    armorType: '傾斜軋製均質鋼車體＋厚重鑄造半卵形砲塔',
    aps: '無（後期部分現代化型加裝聯絡一型反應裝甲）',
    fcs: '光學合像測距儀與早期主動紅外線夜視燈',
    variants: [
      'T-54 / T-55（基本型與核生化防護型）',
      'T-55AM（加裝 BDD 眉毛狀附加裝甲與雷射測距）',
      '59式（中國授權仿製並衍生多型改裝車）'
    ],
    ratings: {
      firepower: 56,
      protection: 54,
      mobility: 72,
      electronics: 42,
      logistics: 98
    }
  }
];

export const GENERATIONS = [
  {
    rank: 1,
    label: '第一代主力戰車',
    period: '1945 — 1960 年代初期',
    doctrine:
      '二戰後各國逐步汰除輕、中、重型戰車分工，改以單一「主力戰車」承擔機動與突破任務。特徵為厚重均質鋼裝甲、90–100mm 線膛砲與早期核生化三防系統。',
    milestones: 'T-54/T-55、M48 Patton、Centurion（百夫長）'
  },
  {
    rank: 2,
    label: '第二代主力戰車',
    period: '1960 — 1970 年代末期',
    doctrine:
      '面對高爆破甲彈（HEAT）威脅與夜戰需求，發展分化為高機動派（Leopard 1）與平衡火控派（M60A3），普遍換裝北約標準 105mm L7 線膛砲與雷射測距／熱像儀。',
    milestones: 'Leopard 1、M60A3、T-62、74 式'
  },
  {
    rank: 3,
    label: '第三代主力戰車',
    period: '1980 — 1990 年代',
    doctrine:
      '喬巴姆（Chobham）複合裝甲問世讓裝甲重新超越反戰車飛彈穿深；主砲全面升級 120mm / 125mm 並搭配 1,200–1,500 匹馬力動力包與雙軸穩定行進間射擊能力。',
    milestones: 'M1 Abrams、Leopard 2A4、Challenger 2、C1 Ariete'
  },
  {
    rank: 3.5,
    label: '第三代半（數位化與主動防禦世代）',
    period: '2000 年代 — 至今',
    doctrine:
      '保留經實戰驗證的第三代底盤架構，全面導入 C4I 戰場數位網路、獵-殲（Hunter-Killer）雙獨立熱像火控、可編程多用途彈藥及硬殺主動防禦系統（APS）。',
    milestones: 'M1A2 SEPv3、Leopard 2A7V、K2 黑豹、10 式、Merkava Mk.4M、T-90M、ZTZ-99A'
  },
  {
    rank: 4,
    label: '第四代（無人砲塔與架構革新世代）',
    period: '2015 年代 — 探索中',
    doctrine:
      '取消砲塔內乘員編制，將乘員集中於高防護獨立裝甲艙，全面依賴遙控無人砲塔、相控陣雷達協同反飛彈／反無人機防禦，以及為更大口徑主砲預留架構。',
    milestones: 'T-14 阿瑪塔（以及次世代概念驗證車如 AbramsX、EMBT、KF51）'
  }
];

export const GLOSSARY = [
  {
    id: 'composite-armor',
    category: '裝甲防護',
    term: '複合裝甲（Composite / Chobham Armor）',
    enTerm: 'Multi-Layer Ceramic & Metal Matrix',
    definition:
      '透過結合高硬度鋼板、氧化鋁或碳化矽陶瓷、鈦合金、貧鈾層與彈性吸能夾層的多層結構，同時消耗尾翼穩定脫殼穿甲彈的動能與瓦解聚能破甲彈（HEAT）的高溫金屬射流，單位重量防護效率遠高於傳統均質鋼。',
    relatedIds: ['m1a2-sepv3', 'leopard-2a7v', 'challenger-2']
  },
  {
    id: 'era-armor',
    category: '裝甲防護',
    term: '爆破反應裝甲（ERA）',
    enTerm: 'Explosive Reactive Armor',
    definition:
      '安裝於車體外部的盒狀夾層裝甲，內部含鈍感炸藥。當敵方穿甲彈或破甲彈命中引爆時，反應裝甲鋼板會高速向外側錯動切斷金屬射流或偏折穿甲彈芯。現代「重型雙防 ERA」（如 Relikt、Malachit）亦可顯著削弱動能穿甲彈威脅。',
    relatedIds: ['t90m', 't14-armata', 'ztz-99a']
  },
  {
    id: 'aps-system',
    category: '裝甲防護',
    term: '主動防禦系統（APS）',
    enTerm: 'Active Protection System (Hard-Kill / Soft-Kill)',
    definition:
      '分為「軟殺（Soft-Kill）」與「硬殺（Hard-Kill）」。軟殺透過雷射告警、多頻譜煙幕與紅外干擾欺騙敵方飛彈導引頭；硬殺則利用車載毫米波雷達偵測來襲的火箭彈或反戰車飛彈，在距離車體數公尺外發射攔截彈將其物理摧毀。',
    relatedIds: ['merkava-mk4m', 'm1a2-sepv3', 't14-armata']
  },
  {
    id: 'apfsds',
    category: '火力彈藥',
    term: '尾翼穩定脫殼穿甲彈（APFSDS）',
    enTerm: 'Armor-Piercing Fin-Stabilized Discarding Sabot',
    definition:
      '現代戰車對抗敵方主力戰車的核心動能彈種。發射後彈托脫落，留下一枚極細長的高密度鎢合金或貧鈾彈芯，以每秒 1,500–1,800 公尺的超高初速憑純粹動能貫穿重裝甲。長管滑膛砲（如 L/55）可賦予其更高動能。',
    relatedIds: ['leopard-2a7v', 'k2-black-panther', 'm1a2-sepv3']
  },
  {
    id: 'autoloader',
    category: '火力彈藥',
    term: '自動裝彈機（尾艙式 vs 轉盤式）',
    enTerm: 'Bustle vs Carousel Autoloader',
    definition:
      '以機械取代裝填手可將乘員縮減至三人並減小車體體積。蘇／俄與中系多採車底「轉盤式」裝彈機（低矮但受限於彈芯長度且易波及乘員艙）；法、日、韓等新銳戰車則採「砲塔尾艙式」裝彈機，兼顧防爆洩壓安全與長彈芯相容性。',
    relatedIds: ['leclerc', 'k2-black-panther', 'type-10', 't90m']
  },
  {
    id: 'hunter-killer',
    category: '火控與電戰',
    term: '獵-殲火控系統（Hunter-Killer）',
    enTerm: 'Independent Commander Thermal Viewer + Ballistic FCS',
    definition:
      '指車長擁有可 360 度獨立旋轉且具備熱像儀的「車長週視瞄準鏡（CITV / PERI）」。當砲手正在瞄準並摧毀第一個目標時，車長可同步搜尋下一個威脅並一鍵將砲塔引導至新目標方位，使接戰效率倍增。',
    relatedIds: ['m1a2-sepv3', 'leopard-2a7v', 'type-10', 'ztz-99a']
  },
  {
    id: 'hydropneumatic',
    category: '動力懸吊',
    term: '液氣壓懸吊系統（ISU）',
    enTerm: 'In-arm Hydropneumatic Suspension Unit',
    definition:
      '相較傳統扭力桿懸吊，液氣壓懸吊能以油氣壓力主動調整每對路輪的高度，使戰車車身能「跪姿」前傾以獲取額外的火砲俯角，或在反斜面陣地隱藏車身僅露出砲塔，同時提升高速越野乘員舒適度與射擊穩定性。',
    relatedIds: ['k2-black-panther', 'type-10']
  },
  {
    id: 'blow-off-panels',
    category: '裝甲防護',
    term: '砲塔尾艙防爆隔艙與洩壓板',
    enTerm: 'Compartmentalized Ammo & Blow-Off Panels',
    definition:
      '將待發主砲彈藥集中存放於砲塔後方的獨立裝甲隔艙內，並以裝甲防爆門與乘員艙區隔；隔艙頂部裝設刻意弱化的洩壓蓋板。當彈藥遭貫穿誘發起火殉爆時，爆炸氣浪會衝破頂部洩壓板向上釋放，保住乘員性命。',
    relatedIds: ['m1a2-sepv3', 'leopard-2a7v', 'k2-black-panther']
  }
];
