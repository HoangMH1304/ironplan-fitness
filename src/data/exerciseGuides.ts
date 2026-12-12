import type {
  Exercise,
  ExperienceLevel,
  TrainingGoal,
  WeightUnit,
} from '../types/fitness';

export type WeightProfileKind =
  | 'barbell'
  | 'dumbbell_each'
  | 'cable_stack'
  | 'machine_total'
  | 'kettlebell'
  | 'bodyweight'
  | 'cardio';

export interface WeightProfile {
  kind: WeightProfileKind;
  /** Ratio vs user's bodyWeightKg for [min, max] per experience level (used for weighted lifts) */
  bwRatio?: Record<ExperienceLevel, [number, number]>;
  /** Standard bar weight in kg (20 for Olympic barbell, 10 for EZ-bar) */
  barWeightKg?: number;
  /** Minimum practical weight in kg (e.g. empty bar 20kg, or 4kg dumbbell) */
  minKg?: number;
  /** Step increment for rounding (2.5 for barbell/machine, 2 for dumbbell) */
  stepKg?: number;
  /** Concrete prescription per level for bodyweight / cardio exercises */
  levelPresets?: Record<ExperienceLevel, { short: string; detail: string; warmup: string }>;
}

export interface ExerciseCoachingGuide {
  equipmentSetup: string;
  breathing: string;
  tipsTricks: [string, string];
  commonMistakes: [string, string];
  weightProfile: WeightProfile;
}

export const EXPERIENCE_LABELS: Record<ExperienceLevel, { label: string; desc: string }> = {
  beginner: { label: 'Mới tập', desc: '< 6 tháng' },
  intermediate: { label: 'Trung cấp', desc: '6–24 tháng' },
  advanced: { label: 'Nâng cao', desc: '2+ năm' },
};

export const EXERCISE_GUIDES: Record<string, ExerciseCoachingGuide> = {
  // ===================== CHEST (GYM) =====================
  'barbell-bench-press': {
    equipmentSetup:
      'Đặt móc thanh đòn (J-cup) cao ngang cổ tay khi nằm thẳng tay; lắp khóa kẹp (collar) 2 bên; nếu tập 1 mình nên đặt thanh chắn an toàn cao hơn ngực ~2cm.',
    breathing: 'Hít sâu nén bụng trước khi hạ đòn → nín nhẹ qua điểm đáy → thở ra mạnh khi đẩy lên gần đỉnh.',
    tipsTricks: [
      'Tưởng tượng đang "bẻ cong thanh đòn" hướng về phía chân để khóa chặt cơ xô và bảo vệ khớp vai.',
      'Đạp gót chân chắc xuống sàn tạo lực đẩy nhẹ về phía đầu (leg drive), giữ mông dính chặt ghế.',
    ],
    commonMistakes: [
      'Dang khuỷu tay ngang 90° dễ gây đau khớp vai trước (nên khép góc 45–60°).',
      'Nảy thanh đòn bật khỏi ngực để ăn gian lực thay vì dừng kiểm soát 0.5 giây.',
    ],
    weightProfile: {
      kind: 'barbell',
      barWeightKg: 20,
      minKg: 20,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.45, 0.65],
        intermediate: [0.8, 1.05],
        advanced: [1.15, 1.45],
      },
    },
  },
  'incline-dumbbell-press': {
    equipmentSetup:
      'Chỉnh lưng ghế dốc nấc 2 (góc 30° — không dựng 45° kẻo ăn hết vào vai); nâng phần đệm ngồi lên 1 nấc để không bị trượt mông xuống.',
    breathing: 'Hít vào khi hạ tạ sâu ngang ngực trên → thở ra đều khi đẩy lên.',
    tipsTricks: [
      'Đá từng quả tạ đơn lên bằng đầu gối khi ngả lưng ra sau để đỡ tốn sức và không lệch vai.',
      'Xoay nhẹ cổ tay vào trong ~15° (neutral nhẹ) giúp khớp vai êm hơn rất nhiều khi lên tạ nặng.',
    ],
    commonMistakes: [
      'Dựng ghế quá đứng (45–60°) biến bài ngực trên thành bài đẩy vai trước.',
      'Đập hai quả tạ vào nhau trên đỉnh làm mất lực căng cơ ngực.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 6,
      stepKg: 2,
      bwRatio: {
        beginner: [0.14, 0.2],
        intermediate: [0.24, 0.34],
        advanced: [0.36, 0.48],
      },
    },
  },
  'incline-barbell-press': {
    equipmentSetup:
      'Đặt ghế dốc 30° căn thẳng chính giữa giá đòn; móc thanh đòn vừa tầm nhấc lên không phải nhô vai ra khỏi ghế.',
    breathing: 'Hít sâu nén bụng trước khi hạ về gần xương đòn → thở ra khi đẩy qua nửa hành trình.',
    tipsTricks: [
      'Nắm tay hẹp hơn Bench ngang khoảng 1 đốt ngón tay giúp đẩy ngực trên khỏe và ổn định hơn.',
      'Nhìn cố định vào 1 điểm trên trần nhà làm mốc để quỹ đạo thanh đòn luôn thẳng.',
    ],
    commonMistakes: [
      'Hạ thanh đòn quá thấp về phía bụng như Bench ngang.',
      'Nhấc mông rời khỏi ghế khi đẩy hiệp cuối.',
    ],
    weightProfile: {
      kind: 'barbell',
      barWeightKg: 20,
      minKg: 20,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.4, 0.55],
        intermediate: [0.7, 0.9],
        advanced: [1.0, 1.25],
      },
    },
  },
  'dumbbell-bench-press': {
    equipmentSetup:
      'Chọn ghế phẳng chắc chắn, đặt 2 tạ đơn dựng thẳng trên đùi rồi ngả người xuống đồng thời kéo tạ sát ngực.',
    breathing: 'Hít vào khi hạ tạ sâu 2–3 giây → thở ra khi đẩy lên siết ngực.',
    tipsTricks: [
      'Ở điểm thấp nhất, hạ cùi chỏ thấp hơn mặt ghế 2–3cm để tận dụng độ giãn sâu hơn tạ đòn.',
      'Kết thúc set hãy co gối lên đón tạ về đùi rồi bật ngồi dậy an toàn thay vì ném tạ sang 2 bên.',
    ],
    commonMistakes: [
      'Cổ tay bị bẻ ngửa ra sau gây đau cổ tay (giữ đốt tay thẳng hướng lên trần).',
      'Hạ tạ quá nhanh mất kiểm soát ở đáy.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 6,
      stepKg: 2,
      bwRatio: {
        beginner: [0.16, 0.24],
        intermediate: [0.28, 0.38],
        advanced: [0.42, 0.54],
      },
    },
  },
  'machine-chest-press': {
    equipmentSetup:
      'Chỉnh chiều cao ghế sao cho 2 tay cầm nằm đúng ngang giữa ngực (không cao ngang vai); nếu máy có bàn đạp chân thì dùng chân đẩy tay cầm ra trước khi nắm.',
    breathing: 'Hít vào khi trả tay về chậm → thở ra dứt khoát khi đẩy ra trước.',
    tipsTricks: [
      'Rất an toàn để đẩy sát ngưỡng thất bại (RPE 9–10) hoặc làm Drop Set ngay cuối buổi ngực.',
      'Áp chặt sau đầu và bả vai vào đệm để cô lập hoàn toàn cơ ngực.',
    ],
    commonMistakes: [
      'Đẩy hết cỡ làm 2 vai bị cuốn trượt ra phía trước khỏi đệm ghế.',
      'Chỉnh ghế quá thấp khiến tay cầm ngang cổ, dễ đau khớp vai.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 15,
      stepKg: 5,
      bwRatio: {
        beginner: [0.4, 0.6],
        intermediate: [0.7, 1.0],
        advanced: [1.05, 1.4],
      },
    },
  },
  'cable-chest-flye': {
    equipmentSetup:
      'Chỉnh 2 ròng rọc máy cáp đôi cao ngang ngực hoặc vai; gắn tay cầm đơn (D-handle); đứng chính giữa máy rồi bước 1 chân lên trước nửa bước.',
    breathing: 'Hít vào khi mở rộng tay kéo giãn ngực → thở ra mạnh khi ép 2 tay gặp nhau trước ngực.',
    tipsTricks: [
      'Tưởng tượng đang ép 2 phần bắp tay trong chạm vào nhau (không chỉ đưa 2 bàn tay chạm nhau).',
      'Giữ điểm ép tối đa 1 giây và bắt chéo nhẹ 2 cổ tay luân phiên trái/phải để siết sâu rãnh ngực.',
    ],
    commonMistakes: [
      'Chọn tạ quá nặng khiến bạn phải gập khuỷu biến bài ép thành bài đẩy cáp.',
      'Đổ người đung đưa theo đà tạ.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 5,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.1, 0.16],
        intermediate: [0.18, 0.26],
        advanced: [0.28, 0.38],
      },
    },
  },
  'pec-deck-flye': {
    equipmentSetup:
      'Chỉnh chiều cao ghế để tay cầm ngang giữa ngực; chỉnh chốt độ mở cánh tay ở nấc 2 hoặc 3 (vừa căng ngực dễ chịu, không quá vặn vai ra sau).',
    breathing: 'Hít vào khi mở chậm 3 giây → thở ra khi khép 2 tay vào giữa.',
    tipsTricks: [
      'Hạ thấp cầu vai xuống xa tai, ưỡn ngực lên suốt cả hiệp để cảm nhận cơ ngực nóng rực.',
      'Giữ nhẹ ở điểm đóng hoàn toàn 1 giây, không để 2 cục tạ chạm nhau kêu cạch khi mở ra.',
    ],
    commonMistakes: [
      'So vai rụt cổ khiến cơ cầu vai làm việc thay ngực.',
      'Để chốt mở cánh tay quá sâu ra sau gây căng dây chằng vai trước.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 15,
      stepKg: 5,
      bwRatio: {
        beginner: [0.35, 0.55],
        intermediate: [0.65, 0.9],
        advanced: [0.95, 1.25],
      },
    },
  },
  'weighted-chest-dip': {
    equipmentSetup:
      'Chọn thanh xà kép rộng vừa hơn vai một chút (hoặc máy Assisted Dip nếu mới tập); nếu lên nâng cao dùng đai đeo tạ kẹp đĩa tạ giữa 2 chân.',
    breathing: 'Hít vào khi hạ người sâu có kiểm soát → thở ra mạnh khi đẩy lên.',
    tipsTricks: [
      'Gập đầu gối nhẹ đưa cẳng chân ra sau và hơi chúi cằm về trước giúp trọng tâm đổ 20° vào ngực dưới.',
      'Xuống đến khi bắp tay song song sàn (hoặc thấp hơn 2cm nếu vai dẻo), không cần xuống quá lố.',
    ],
    commonMistakes: [
      'Giữ lưng thẳng đứng 90° làm bài ăn chủ yếu vào tay sau thay vì ngực dưới.',
      'Sụp cầu vai lên sát tai ở điểm đáy.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Máy hỗ trợ (-15 đến -25kg)',
          detail: 'Dùng máy Assisted Dip trợ lực 15–25kg hoặc dây kháng lực × 8–10 reps',
          warmup: '1 set Push-ups 12 cái làm nóng vai & khuỷu tay',
        },
        intermediate: {
          short: 'Trọng lượng cơ thể',
          detail: 'Tập bằng trọng lượng cơ thể (BW) × 10–15 reps sạch form',
          warmup: '1 set 6–8 cái nhịp chậm kiểm soát',
        },
        advanced: {
          short: 'Đeo thêm +10 đến +25kg',
          detail: 'Đeo đai tạ thêm 10–25kg × 8–10 reps (hoặc 15–20 cái BW)',
          warmup: '1 set BW × 10 cái trước khi đeo tạ',
        },
      },
    },
  },

  // ===================== BACK (GYM) =====================
  'lat-pulldown': {
    equipmentSetup:
      'Gắn thanh ngang dài (Lat Bar) vào ròng rọc trên; chỉnh đệm khóa đùi ép khít sát mặt trên đùi để người không bị kéo bật lên.',
    breathing: 'Hít vào khi thả thanh lên cao giãn xô → thở ra khi kéo thanh xuống sát ngực trên.',
    tipsTricks: [
      'Cầm ngón cái cùng chiều 4 ngón (thumbless grip) như cái móc câu để giảm mỏi tay trước.',
      'Hạ bả vai xuống trước 1 nhịp rồi kéo khuỷu tay hướng xuống túi quần (thay vì kéo bằng bàn tay).',
    ],
    commonMistakes: [
      'Ngả người ra sau quá 35° giật tạ bằng lưng dưới như đang chèo thuyền.',
      'Kéo thanh xuống tận bụng làm khớp vai xoay sụp về trước.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 20,
      stepKg: 5,
      bwRatio: {
        beginner: [0.45, 0.6],
        intermediate: [0.7, 0.9],
        advanced: [0.95, 1.2],
      },
    },
  },
  'neutral-grip-pulldown': {
    equipmentSetup:
      'Gắn tay cầm chữ V (V-bar / Close Neutral Handle) hoặc thanh MAG grip hẹp; khóa chặt đệm đùi.',
    breathing: 'Hít vào khi duỗi thẳng tay lên trên → thở ra khi kéo tay cầm về vùng chân ngực.',
    tipsTricks: [
      'Giữ 2 khuỷu tay khép sát 2 bên sườn sẽ kéo sâu vào phần xô dưới (lower lats) cực phê.',
      'Tạm dừng 1 giây ở điểm dưới và ưỡn ngực đón tay cầm thay vì cúi gù lưng xuống.',
    ],
    commonMistakes: [
      'Thả tạ giật ngược lên quá nhanh mất pha giãn cơ (eccentric).',
      'Kéo bằng lực gập cổ tay và bắp tay trước quá nhiều.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 20,
      stepKg: 5,
      bwRatio: {
        beginner: [0.45, 0.62],
        intermediate: [0.72, 0.92],
        advanced: [0.98, 1.25],
      },
    },
  },
  'barbell-bent-over-row': {
    equipmentSetup:
      'Đặt thanh đòn trên sàn hoặc thanh chắn rack ngang đầu gối để dễ nhấc; lắp khóa kẹp 2 bên; đứng chân rộng ngang hông.',
    breathing: 'Hít sâu nén bụng giữ cột sống cứng → thở ra khi kéo đòn chạm vùng rốn/bụng dưới.',
    tipsTricks: [
      'Giữ góc thân cố định ~45° và trượt đòn sát đùi lên vùng hông (đừng kéo lên tận ngực).',
      'Dùng dây kéo lưng (lifting straps) ở set nặng để lực nắm không bị mỏi trước cơ lưng.',
    ],
    commonMistakes: [
      'Cong gù lưng dưới khi mệt — lập tức hạ tạ nếu không giữ được lưng thẳng.',
      'Đứng gần như thẳng 75° biến bài chèo lưng thành bài nhún cầu vai.',
    ],
    weightProfile: {
      kind: 'barbell',
      barWeightKg: 20,
      minKg: 20,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.45, 0.65],
        intermediate: [0.75, 1.0],
        advanced: [1.05, 1.35],
      },
    },
  },
  'seated-cable-row': {
    equipmentSetup:
      'Gắn tay cầm chữ V (hoặc thanh rộng ngang vai cho lưng trên); đặt 2 chân vững lên bàn đạp, gối hơi chùng 15° không khóa thẳng.',
    breathing: 'Hít vào khi vươn vai nhẹ về trước giãn lưng giữa → thở ra khi kéo về bụng dưới.',
    tipsTricks: [
      'Cho phép 2 bả vai trượt mở ra trước ở cuối pha thả, rồi ép chặt 2 bả vai lại với nhau khi kéo về.',
      'Giữ thân trên gần như thẳng đứng (chỉ dao động nhẹ 5–10°), tránh lắc lưng mạnh.',
    ],
    commonMistakes: [
      'Ngửa người ra sau như đang nằm khi kéo mức tạ quá sức.',
      'Nhún cầu vai lên sát tai làm mỏi cổ vai gáy.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 20,
      stepKg: 5,
      bwRatio: {
        beginner: [0.45, 0.65],
        intermediate: [0.75, 0.95],
        advanced: [1.05, 1.35],
      },
    },
  },
  'one-arm-dumbbell-row': {
    equipmentSetup:
      'Chống 1 tay lên ghế phẳng (hoặc đầu ghế dựng 45°), chân cùng bên bước ra sau trụ vững trên sàn; lưng thẳng song song mặt đất.',
    breathing: 'Hít vào khi hạ tạ sâu giãn hết xô → thở ra khi kéo tạ theo đường vòng cung về hông.',
    tipsTricks: [
      'Kéo tạ hướng về "túi quần sau" thay vì kéo thẳng đứng lên nách — sẽ ăn thẳng vào xô mà không mỏi tay.',
      'Bắt đầu tập tay yếu hơn trước và tập đúng số rep đó cho tay khỏe để cân bằng 2 bên lưng.',
    ],
    commonMistakes: [
      'Xoay vặn cả cột sống và vai lên trời để giật quả tạ nặng.',
      'Cúi gục đầu nhìn chân làm cong lưng trên.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 8,
      stepKg: 2,
      bwRatio: {
        beginner: [0.18, 0.26],
        intermediate: [0.3, 0.42],
        advanced: [0.46, 0.62],
      },
    },
  },
  'chest-supported-row': {
    equipmentSetup:
      'Chỉnh chiều cao ghế sao cho mép trên đệm tựa nằm ngay dưới xương ức; chỉnh độ xa tay cầm vừa đủ duỗi thẳng tay ở điểm đầu.',
    breathing: 'Hít vào khi duỗi vai về trước → thở ra khi kéo khuỷu tay ra sau ép lưng giữa.',
    tipsTricks: [
      'Vì có đệm đỡ ngực triệt tiêu gian lận, bạn cứ thả lỏng lưng dưới và tập trung 100% siết lưng giữa 1 giây.',
      'Tay cầm ngang (overhand) ăn nhiều lưng trên/vai sau; tay cầm dọc (neutral) ăn nhiều cơ xô.',
    ],
    commonMistakes: [
      'Nhấc ngực rời khỏi đệm khi kéo những rep cuối.',
      'Gập cổ tay móc vào trong làm mỏi cẳng tay.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 20,
      stepKg: 5,
      bwRatio: {
        beginner: [0.45, 0.65],
        intermediate: [0.75, 1.0],
        advanced: [1.1, 1.4],
      },
    },
  },
  'conventional-deadlift': {
    equipmentSetup:
      'Dùng bánh tạ đường kính tiêu chuẩn (20kg hoặc bumper plate) để thanh đòn cao chuẩn 22.5cm; đứng sát ống chân cách đòn 2–3cm; đi giày đế phẳng hoặc đi tất.',
    breathing: 'Hít sâu nén bụng 360° ở đáy → nín giữ core suốt lúc kéo lên → thở ra khi đứng thẳng hoặc đặt xuống sàn.',
    tipsTricks: [
      '"Kéo rơ thanh đòn" (pull the slack out) nghe tiếng tạch nhẹ trước khi đạp chân để lưng không bị giật.',
      'Nghĩ rằng bạn đang ĐẠP SÀN ĐI XUỐNG bằng chân thay vì kéo tạ bằng lưng.',
    ],
    commonMistakes: [
      'Để thanh đòn quá xa ống chân khiến lực đòn bẩy dồn toàn bộ vào thắt lưng.',
      'Giật mông lên trước khi tạ rời sàn làm gù lưng.',
    ],
    weightProfile: {
      kind: 'barbell',
      barWeightKg: 20,
      minKg: 40,
      stepKg: 5,
      bwRatio: {
        beginner: [0.75, 1.05],
        intermediate: [1.25, 1.65],
        advanced: [1.8, 2.25],
      },
    },
  },
  'cable-face-pull': {
    equipmentSetup:
      'Chỉnh ròng rọc ngang tầm trán hoặc cao hơn đầu 1 chút; gắn dây thừng đôi (rope); cầm ngửa lòng bàn tay hướng vào nhau (ngón cái chĩa về sau).',
    breathing: 'Hít vào khi trả dây về trước → thở ra khi kéo tách rộng 2 đầu dây ngang 2 bên tai.',
    tipsTricks: [
      'Ở cuối chuyển động, hãy làm tư thế "gồng chuột đôi" (double biceps) để xoay ngoài khớp vai tối đa.',
      'Ưu tiên tạ vừa phải (15–20 reps) — đây là bài vàng giúp hết đau vai khi đẩy ngực nặng.',
    ],
    commonMistakes: [
      'Chọn tạ quá nặng rồi ngả người kéo bằng trọng lượng cơ thể.',
      'Để khuỷu tay cao hơn cổ tay khiến vai bị xoay trong.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 10,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.15, 0.22],
        intermediate: [0.25, 0.35],
        advanced: [0.38, 0.5],
      },
    },
  },

  // ===================== SHOULDERS (GYM) =====================
  'barbell-overhead-press': {
    equipmentSetup:
      'Đặt móc thanh đòn trong rack ngang tầm vai/xương đòn; nắm đòn rộng hơn vai một chút, khuỷu tay hơi đưa nhẹ ra trước thanh đòn.',
    breathing: 'Hít sâu siết chặt bụng & mông trước khi đẩy → thở ra khi đòn qua đỉnh đầu.',
    tipsTricks: [
      'Siết chặt cơ mông như đang kẹp đồng xu sẽ khóa chặt khung chậu, giúp không bao giờ bị đau lưng dưới.',
      'Hơi rụt cằm ra sau nhường đường cho đòn đi thẳng, qua trán lập tức đưa đầu về vị trí tự nhiên.',
    ],
    commonMistakes: [
      'Ưỡn cong lưng dưới quá mức biến bài đứng đẩy vai thành bài đẩy ngực trên.',
      'Đẩy thanh đòn vòng cung ra phía trước mặt thay vì đi thẳng đứng.',
    ],
    weightProfile: {
      kind: 'barbell',
      barWeightKg: 20,
      minKg: 20,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.3, 0.45],
        intermediate: [0.55, 0.72],
        advanced: [0.8, 1.0],
      },
    },
  },
  'dumbbell-shoulder-press': {
    equipmentSetup:
      'Chỉnh ghế dựng gần thẳng (góc 75–80°, lùi 1 nấc so với 90° để khớp vai tự nhiên hơn); đạp chân chắc xuống sàn.',
    breathing: 'Hít vào khi hạ tạ xuống ngang tai → thở ra mạnh khi đẩy thẳng lên đỉnh.',
    tipsTricks: [
      'Đưa khuỷu tay hơi chếch về phía trước ~30° (mặt phẳng xương bả vai) giúp đẩy nặng hơn và không đau vai.',
      'Hạ sâu chạm nhẹ tầm dái tai rồi đẩy ngay, tránh dừng quá lâu ở đỉnh.',
    ],
    commonMistakes: [
      'Dang 2 khuỷu tay thẳng hàng 180° sang 2 bên gây chèn ép khớp vai.',
      'Nhún lưng rời khỏi đệm ghế ở những rep cuối.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 6,
      stepKg: 2,
      bwRatio: {
        beginner: [0.12, 0.18],
        intermediate: [0.22, 0.3],
        advanced: [0.34, 0.44],
      },
    },
  },
  'machine-shoulder-press': {
    equipmentSetup:
      'Chỉnh ghế sao cho tay cầm nằm ngang tầm cằm/vai trên; tựa chặt lưng và đầu vào đệm.',
    breathing: 'Hít vào khi hạ chậm 2 giây → thở ra khi đẩy lên gần thẳng tay.',
    tipsTricks: [
      'Nếu máy có 2 kiểu tay cầm, tay cầm song song (neutral) rất thân thiện cho người hay bị lạo xạo khớp vai.',
      'Không khóa cứng khớp khuỷu tay ở đỉnh để giữ máu bơm liên tục vào vai.',
    ],
    commonMistakes: [
      'Nhún cầu vai lên sát tai khi đẩy.',
      'Thả tạ rơi mạnh xuống chốt ở cuối mỗi rep.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 15,
      stepKg: 5,
      bwRatio: {
        beginner: [0.3, 0.45],
        intermediate: [0.55, 0.8],
        advanced: [0.85, 1.15],
      },
    },
  },
  'dumbbell-lateral-raise': {
    equipmentSetup:
      'Đứng thẳng cầm 2 tạ đơn nhẹ hai bên hông (hoặc ngồi trên ghế để triệt tiêu đà vung lưng).',
    breathing: 'Hít vào ở đáy → thở ra nhẹ khi nâng tạ sang ngang tầm vai.',
    tipsTricks: [
      'Đừng nghĩ "nâng tạ lên trời" — hãy nghĩ "đẩy 2 quả tạ vươn xa ra 2 bức tường bên cạnh" để không ăn vào cầu vai.',
      'Hơi đổ người về trước 10° và nâng chếch trước ~15° sẽ ăn cực sâu vào múi vai giữa tạo bờ vai rộng.',
    ],
    commonMistakes: [
      'Cầm tạ quá nặng rồi nhún gối vung lưng lấy đà.',
      'Nâng tay cao quá đầu và xoay ngón cái chúc xuống quá sâu gây đau khớp vai.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 4,
      stepKg: 2,
      bwRatio: {
        beginner: [0.06, 0.09],
        intermediate: [0.11, 0.16],
        advanced: [0.18, 0.24],
      },
    },
  },
  'cable-lateral-raise': {
    equipmentSetup:
      'Chỉnh ròng rọc ở mức ngang cổ tay/đùi (không cần sát sàn để lực căng vào đúng pha giãn); gắn tay cầm đơn, đứng nghiêng vuông góc máy.',
    breathing: 'Hít vào khi thả tay ngang trước đùi → thở ra khi kéo ngang lên tầm vai.',
    tipsTricks: [
      'Tay không tập nắm chắc vào cột máy và hơi nghiêng người ra xa máy ~15° giúp cô lập vai giữa siêu đỉnh.',
      'Dây cáp đi qua phía trước hay phía sau đùi đều tốt — chọn hướng bạn thấy vai căng nhất.',
    ],
    commonMistakes: [
      'Vung thân người lắc sang bên để giật tạ.',
      'Gập khuỷu tay quá nhiều biến thành bài kéo cáp lên vai.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 2.5,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.06, 0.09],
        intermediate: [0.11, 0.16],
        advanced: [0.18, 0.24],
      },
    },
  },
  'reverse-pec-deck': {
    equipmentSetup:
      'Chỉnh chốt cánh tay máy bướm về nấc trong cùng (sát nhau); ngồi úp ngực áp sát đệm, chỉnh chiều cao ghế để tay cầm ngang tầm vai.',
    breathing: 'Hít vào khi đưa tay về trước → thở ra khi quét 2 tay mở rộng ra sau.',
    tipsTricks: [
      'Cầm kiểu lòng bàn tay úp xuống hoặc hướng vào nhau và đẩy vươn xa ra 2 bên — tránh ép 2 bả vai quá sát nhau kẻo ăn sang lưng giữa.',
      'Hạ chậm 2–3 giây và giữ lực căng liên tục ở mặt sau vai.',
    ],
    commonMistakes: [
      'Nhấc ngực khỏi đệm giật người ra sau.',
      'Chọn tạ quá nặng khiến cơ cầu vai và lưng giữa gánh hết.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 10,
      stepKg: 5,
      bwRatio: {
        beginner: [0.22, 0.35],
        intermediate: [0.4, 0.58],
        advanced: [0.65, 0.85],
      },
    },
  },
  'dumbbell-rear-delt-flye': {
    equipmentSetup:
      'Chỉnh ghế dốc 30° nằm sấp ngực lên ghế (khuyên dùng cho người mới để đỡ mỏi lưng dưới), hoặc đứng gập hông sâu ~75°.',
    breathing: 'Hít vào khi thả 2 tạ xuống dưới ngực → thở ra khi mở tay sang ngang.',
    tipsTricks: [
      'Kéo tay hơi chếch về phía hông khoảng 30° thay vì ngang 90° giúp bám đúng chiều sợi cơ vai sau.',
      'Giữ 0.5 giây ở điểm cao nhất với mức tạ nhẹ nhưng rep cao (15–20 reps).',
    ],
    commonMistakes: [
      'Vung tay bằng lực quán tính quá nhanh.',
      'Gù lưng khi đứng gập người.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 4,
      stepKg: 2,
      bwRatio: {
        beginner: [0.06, 0.09],
        intermediate: [0.11, 0.15],
        advanced: [0.17, 0.23],
      },
    },
  },

  // ===================== BICEPS (GYM) =====================
  'barbell-bicep-curl': {
    equipmentSetup:
      'Ưu tiên thanh đòn cong EZ-Bar (~10kg) để êm cổ tay hơn thanh thẳng 20kg; lắp khóa kẹp 2 bên; đứng chân rộng ngang vai.',
    breathing: 'Hít vào khi hạ tạ chậm 2–3 giây → thở ra khi cuốn lên siết chặt bắp tay trước.',
    tipsTricks: [
      'Đứng dựa lưng sát cột/tường sẽ triệt tiêu 100% gian lận, ép bắp tay trước làm việc tối đa.',
      'Hạ xuống duỗi gần thẳng tay (95%) ở đáy để kích hoạt pha giãn cơ cực mạnh.',
    ],
    commonMistakes: [
      'Đung đưa ngửa lưng dưới lấy đà hất tạ lên.',
      'Đưa khuỷu tay chạy tít ra phía trước mặt làm vai trước ăn hộ lực.',
    ],
    weightProfile: {
      kind: 'barbell',
      barWeightKg: 10,
      minKg: 10,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.22, 0.32],
        intermediate: [0.38, 0.52],
        advanced: [0.58, 0.75],
      },
    },
  },
  'incline-dumbbell-curl': {
    equipmentSetup:
      'Chỉnh ghế nghiêng góc 45–60° (nấc 3 hoặc 4); ngồi tựa chặt lưng và vai ra sau, để 2 cánh tay buông thõng tự nhiên phía sau thân.',
    breathing: 'Hít vào khi duỗi thẳng tay ra sau giãn sâu chuột tay → thở ra khi cuốn lên.',
    tipsTricks: [
      'Khóa chặt khuỷu tay ở phía sau thân suốt hiệp — chỉ cần 6–10kg/tay là đã cháy cơ hơn hẳn đứng cuốn nặng.',
      'Khi cuốn qua nửa đường, hơi xoay ngón út hướng lên trên (supination) để siết đỉnh bắp tay.',
    ],
    commonMistakes: [
      'Đưa khuỷu tay trượt lên phía trước khi mệt (mất tác dụng giãn sâu).',
      'Chọn tạ quá nặng bằng mức đứng cuốn thông thường.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 4,
      stepKg: 2,
      bwRatio: {
        beginner: [0.08, 0.12],
        intermediate: [0.14, 0.2],
        advanced: [0.22, 0.28],
      },
    },
  },
  'dumbbell-hammer-curl': {
    equipmentSetup:
      'Đứng thẳng hoặc ngồi ghế, cầm 2 tạ đơn dọc thân sao cho lòng bàn tay hướng vào nhau (ngón cái hướng về trước).',
    breathing: 'Hít vào khi hạ chậm → thở ra khi cuốn lên ngang vai.',
    tipsTricks: [
      'Có thể cuốn chéo nhẹ về phía ngực đối diện (Cross-Body Hammer Curl) để cảm nhận cơ Brachialis & cẳng tay rõ hơn.',
      'Bài này tay khỏe hơn cuốn ngửa 15–20% nên có thể dùng tạ nhỉnh hơn một nấc.',
    ],
    commonMistakes: [
      'Vung tạ liên tục như đánh trống làm mất kiểm soát.',
      'Xoay ngửa cổ tay giữa chừng làm mất tính chất Hammer Curl.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 6,
      stepKg: 2,
      bwRatio: {
        beginner: [0.1, 0.15],
        intermediate: [0.18, 0.25],
        advanced: [0.28, 0.36],
      },
    },
  },
  'cable-bicep-curl': {
    equipmentSetup:
      'Chỉnh ròng rọc máy cáp xuống nấc thấp nhất; gắn thanh thẳng ngắn hoặc thanh cong EZ; đứng lùi lại 1 bước nhỏ để dây cáp căng ngay từ đáy.',
    breathing: 'Hít vào khi hạ chậm có lực kéo cáp → thở ra khi cuốn lên siết 1 giây.',
    tipsTricks: [
      'Ưu điểm của cáp là lực căng không bị mất ở đỉnh như tạ đơn — hãy siết giữ 1 giây ở điểm cao nhất.',
      'Rất tiện làm Drop Set cuối buổi tay chỉ bằng cách rút chốt giảm 1–2 nấc tạ ngay lập tức.',
    ],
    commonMistakes: [
      'Đứng quá sát máy làm góc dây thẳng đứng, mất lực căng ở đáy.',
      'Ngửa người ra sau kéo dây cáp.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 10,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.2, 0.3],
        intermediate: [0.35, 0.5],
        advanced: [0.55, 0.72],
      },
    },
  },

  // ===================== TRICEPS (GYM) =====================
  'cable-tricep-pushdown': {
    equipmentSetup:
      'Chỉnh ròng rọc lên nấc cao nhất; gắn dây thừng (rope) hoặc thanh chữ V; đứng hơi đổ người về trước 15°, ép chặt 2 bắp tay sát hông.',
    breathing: 'Hít vào khi đưa cẳng tay lên ngang ngực → thở ra khi ép thẳng tay xuống dưới.',
    tipsTricks: [
      'Với dây thừng, ở điểm đáy hãy kéo tách rộng 2 đầu dây ra 2 bên đùi và giữ 0.5 giây để siết tối đa tay sau.',
      'Nếu dùng dây thừng bị ngắn quá khi kéo nặng, bạn có thể gắn 2 dây thừng cùng lúc hoặc đổi sang thanh chữ V.',
    ],
    commonMistakes: [
      'Dùng trọng lượng cả người đè sụp xuống thanh kéo.',
      'Đưa khuỷu tay chạy lên tận vai khi thả tạ.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 10,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.22, 0.32],
        intermediate: [0.38, 0.54],
        advanced: [0.6, 0.8],
      },
    },
  },
  'overhead-cable-extension': {
    equipmentSetup:
      'Chỉnh ròng rọc ngang tầm hông hoặc bụng; gắn dây thừng; quay lưng lại máy, bước 1 chân lên trước giữ thăng bằng và đưa 2 khuỷu tay lên cạnh đầu.',
    breathing: 'Hít vào khi gập khuỷu thả tay sâu ra sau gáy → thở ra khi duỗi thẳng tay về trước/trên.',
    tipsTricks: [
      'Các nghiên cứu tăng cơ chỉ ra bài duỗi tay sau qua đầu giúp tăng kích thước tay sau nhanh hơn pushdown tới ~40% nhờ giãn tối đa đầu dài!',
      'Giữ 2 khuỷu tay cố định hướng về phía trước, không dang quá rộng sang 2 bên.',
    ],
    commonMistakes: [
      'Võng lưng dưới quá mức khi đẩy nặng (hãy siết bụng và bước chân trước-sau rộng ra).',
      'Không hạ đủ sâu ra sau gáy.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 10,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.18, 0.28],
        intermediate: [0.32, 0.46],
        advanced: [0.5, 0.68],
      },
    },
  },
  'ez-bar-skull-crusher': {
    equipmentSetup:
      'Dùng thanh đòn cong EZ-Bar (~10kg) lắp khóa kẹp; nằm trên ghế phẳng sao cho đỉnh đầu gần sát mép ghế để có khoảng trống hạ đòn ra sau.',
    breathing: 'Hít vào khi hạ đòn chậm ra phía sau đỉnh đầu → thở ra khi duỗi lên.',
    tipsTricks: [
      'Nghiêng bắp tay về phía sau đầu ~15° (không dựng vuông góc 90°) giúp giữ lực căng liên tục ở đỉnh và êm khớp khuỷu tay hơn nhiều.',
      'Khởi động kỹ khớp khuỷu bằng 1 set Cable Pushdown nhẹ trước khi làm bài này.',
    ],
    commonMistakes: [
      'Hạ thẳng thanh đòn xuống giữa trán dễ gây đau gân khuỷu tay.',
      'Banh 2 khuỷu tay quá rộng sang 2 bên.',
    ],
    weightProfile: {
      kind: 'barbell',
      barWeightKg: 10,
      minKg: 10,
      stepKg: 2.5,
      bwRatio: {
        beginner: [0.2, 0.3],
        intermediate: [0.35, 0.5],
        advanced: [0.55, 0.72],
      },
    },
  },

  // ===================== LEGS (GYM) =====================
  'barbell-back-squat': {
    equipmentSetup:
      'Đặt móc đòn cao ngang giữa ngực (không cao ngang vai để dễ nhấc ra mà không phải nhón chân); đặt thanh an toàn thấp hơn điểm đáy squat ~5cm; đi giày đế phẳng hoặc giày squat.',
    breathing: 'Hít sâu nén chặt cơ bụng 360° ở đỉnh → nín suốt lúc xuống và qua điểm khó → thở ra khi gần đứng thẳng.',
    tipsTricks: [
      'Nếu cổ chân cứng hay bị nhấc gót khi xuống sâu, kê 2 đĩa tạ mỏng 2.5kg dưới 2 gót chân sẽ xuống sâu mượt ngay lập tức.',
      'Bám chặt 3 điểm bàn chân (gót + ức ngón cái + ức ngón út) xuống sàn như đang xoáy chân mở đất.',
    ],
    commonMistakes: [
      'Chụm 2 đầu gối vào trong (knee valgus) khi đạp đứng lên.',
      'Chỉ xuống nửa chừng (half squat) vì lắp quá nhiều tạ.',
    ],
    weightProfile: {
      kind: 'barbell',
      barWeightKg: 20,
      minKg: 20,
      stepKg: 5,
      bwRatio: {
        beginner: [0.55, 0.8],
        intermediate: [1.0, 1.35],
        advanced: [1.5, 1.9],
      },
    },
  },
  'leg-press': {
    equipmentSetup:
      'Chỉnh tựa lưng ngả vừa thoải mái; đặt 2 chân rộng ngang vai ở nửa dưới bàn đạp (muốn ăn đùi trước nhiều hơn đặt thấp hơn một chút); mở chốt khóa 2 bên trước khi hạ.',
    breathing: 'Hít sâu khi hạ bàn đạp sâu sát ngực → thở ra mạnh khi đạp lên.',
    tipsTricks: [
      'Nắm chặt 2 tay cầm bên hông và kéo người dính xuống ghế để mông và lưng dưới KHÔNG BAO GIỜ bị cuộn nhấc lên ở điểm đáy.',
      'Dừng cách điểm khóa cứng đầu gối ~5° khi đạp lên để vừa an toàn vừa không mất lực căng cơ đùi.',
    ],
    commonMistakes: [
      'Khóa thẳng cứng khớp gối khi đạp mức tạ nặng (rất nguy hiểm cho khớp gối!).',
      'Đặt 2 tay chống lên đầu gối đẩy phụ.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 40,
      stepKg: 10,
      bwRatio: {
        beginner: [1.0, 1.4],
        intermediate: [1.7, 2.3],
        advanced: [2.6, 3.4],
      },
    },
  },
  'romanian-deadlift': {
    equipmentSetup:
      'Nhấc thanh đòn từ giá rack ngang hông (nhẹ sức hơn nhấc từ sàn); chân rộng bằng hông, mũi chân hướng thẳng; nắm đòn rộng vừa qua ngoài đùi.',
    breathing: 'Hít sâu nén bụng trước khi đẩy hông ra sau → thở ra khi siết mông đứng thẳng lại.',
    tipsTricks: [
      'Tưởng tượng phía sau có cánh cửa đang mở và bạn dùng mông đẩy thẳng ra sau để đóng cửa lại — ống chân giữ gần như thẳng đứng.',
      'Chỉ cần hạ đến dưới đầu gối ~5–10cm (khi hông hết đẩy ra sau được nữa) — hạ thấp hơn chỉ làm cong lưng dưới.',
    ],
    commonMistakes: [
      'Gập đầu gối quá nhiều biến bài RDL thành Squat.',
      'Để thanh đòn lơ lửng cách xa ống chân gây đau lưng dưới.',
    ],
    weightProfile: {
      kind: 'barbell',
      barWeightKg: 20,
      minKg: 20,
      stepKg: 5,
      bwRatio: {
        beginner: [0.5, 0.75],
        intermediate: [0.95, 1.25],
        advanced: [1.4, 1.75],
      },
    },
  },
  'dumbbell-rdl': {
    equipmentSetup:
      'Cầm 2 tạ đơn sát mặt trước đùi, chân rộng ngang hông, vai kéo gọn về sau.',
    breathing: 'Hít vào khi đẩy hông ra sau chậm 3 giây → thở ra khi siết mông đẩy hông về trước.',
    tipsTricks: [
      'Để 2 quả tạ trượt dọc sát mặt trước đùi & hơi chếch 2 bên đùi giúp giữ lưng cực thẳng.',
      'Dùng dây kéo (straps) nếu bàn tay bị mỏi khi cầm tạ đơn nặng trên 20kg/tay.',
    ],
    commonMistakes: [
      'Ngước cổ nhìn gương trước mặt làm gập đốt sống cổ (nhìn chéo xuống sàn cách 1.5m).',
      'Ngả lưng quá đà ra sau khi đứng thẳng.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 8,
      stepKg: 2,
      bwRatio: {
        beginner: [0.16, 0.24],
        intermediate: [0.28, 0.4],
        advanced: [0.44, 0.56],
      },
    },
  },
  'bulgarian-split-squat': {
    equipmentSetup:
      'Chọn ghế phẳng hoặc bục cao ngang đầu gối; ngồi xuống mép ghế duỗi thẳng 1 chân ra trước để lấy đúng cự ly bước chân rồi đứng dậy gác mu bàn chân sau lên ghế.',
    breathing: 'Hít vào khi hạ gối sau chậm về gần sàn → thở ra mạnh khi đạp chân trước đứng lên.',
    tipsTricks: [
      'Thân trên thẳng ăn nhiều đùi trước; hơi đổ thân về trước 15° sẽ ăn cực sâu vào mông & đùi sau.',
      'Nếu khó giữ thăng bằng, chỉ cầm 1 quả tạ đơn ở tay đối diện chân trước, tay kia vịn nhẹ vào khung rack.',
    ],
    commonMistakes: [
      'Bước chân trước quá gần ghế khiến gót chân bị nhấc lên và căng đầu gối.',
      'Dồn lực đạp bằng chân sau gác ghế thay vì chân trụ phía trước.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 4,
      stepKg: 2,
      bwRatio: {
        beginner: [0.08, 0.14],
        intermediate: [0.18, 0.26],
        advanced: [0.3, 0.4],
      },
    },
  },
  'dumbbell-walking-lunge': {
    equipmentSetup:
      'Chọn hành lang trống dài ~10m trong phòng gym, cầm 2 tạ đơn thả lỏng dọc 2 bên thân.',
    breathing: 'Hít vào khi bước dài và hạ gối sau gần chạm sàn → thở ra khi đạp đứng bước tiếp.',
    tipsTricks: [
      'Bước 2 chân trên 2 đường ray song song rộng bằng hông (đừng bước trên 1 đường thẳng như đi dây để khỏi mất thăng bằng).',
      'Hạ gối sau êm gần chạm sàn ~2cm, tránh đập mạnh đầu gối xuống nền cứng.',
    ],
    commonMistakes: [
      'Bước quá ngắn làm đầu gối trước bị xô mạnh vượt quá mũi chân và nhấc gót.',
      'Đổ sụp thân người về trước khi mệt.',
    ],
    weightProfile: {
      kind: 'dumbbell_each',
      minKg: 6,
      stepKg: 2,
      bwRatio: {
        beginner: [0.1, 0.16],
        intermediate: [0.2, 0.28],
        advanced: [0.32, 0.42],
      },
    },
  },
  'goblet-squat': {
    equipmentSetup:
      'Cầm dựng đứng 1 quả tạ đơn (hoặc tạ ấm) bằng 2 bàn tay ôm đầu tạ áp sát ngay trước ngực, khép 2 khuỷu tay xuống dưới.',
    breathing: 'Hít sâu nén bụng trước khi hạ hông sâu giữa 2 đùi → thở ra khi đứng thẳng.',
    tipsTricks: [
      'Bài học tư thế Squat tốt nhất cho người mới vì quả tạ trước ngực đóng vai trò đối trọng giúp lưng luôn thẳng tắp.',
      'Ở đáy squat, dùng nhẹ 2 khuỷu tay đẩy nhẹ mặt trong 2 đầu gối mở rộng ra đúng hướng mũi chân.',
    ],
    commonMistakes: [
      'Cầm tạ cách xa ngực làm mỏi tay và kéo đổ lưng về trước.',
      'Nhấc gót chân rời mặt sàn.',
    ],
    weightProfile: {
      kind: 'kettlebell',
      minKg: 8,
      stepKg: 2,
      bwRatio: {
        beginner: [0.18, 0.28],
        intermediate: [0.32, 0.45],
        advanced: [0.5, 0.65],
      },
    },
  },
  'leg-extension': {
    equipmentSetup:
      'Chỉnh tựa lưng sao cho khớp đầu gối trùng thẳng với trục xoay (dấu chấm đỏ) của máy; chỉnh thanh đệm chân nằm ngay trên cổ chân (không ở giữa ống chân).',
    breathing: 'Hít vào khi hạ chậm 2–3 giây → thở ra khi đá thẳng chân lên đỉnh.',
    tipsTricks: [
      'Kéo nhẹ mũi chân hướng về phía mặt và giữ siết đùi 1 giây ở điểm thẳng chân nhất để tách nét 4 múi đùi trước.',
      'Nắm chặt 2 tay cầm kéo mông dính chặt ghế suốt hiệp.',
    ],
    commonMistakes: [
      'Đá văng tạ thật nhanh bằng quán tính ở nửa đầu rồi thả rơi tự do.',
      'Nhấc mông rời ghế khi chọn mức tạ quá nặng.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 15,
      stepKg: 5,
      bwRatio: {
        beginner: [0.4, 0.6],
        intermediate: [0.7, 1.0],
        advanced: [1.1, 1.45],
      },
    },
  },
  'seated-leg-curl': {
    equipmentSetup:
      'Chỉnh tựa lưng để khớp gối trùng trục xoay máy; đặt đệm lăn sau gót chân (trên gân Achilles); khóa chặt thanh đệm ép sát mặt trên đùi.',
    breathing: 'Hít vào khi duỗi chân về chậm → thở ra khi móc gập chân sâu xuống dưới ghế.',
    tipsTricks: [
      'Bản NGỒI (Seated) kéo giãn cơ đùi sau ở khớp hông mạnh hơn bản nằm nên giúp phát triển đùi sau nhanh hơn rõ rệt!',
      'Hơi gập nhẹ thân người về trước (giữ lưng thẳng) để tăng thêm độ giãn cho đùi sau.',
    ],
    commonMistakes: [
      'Không khóa chặt thanh đùi khiến đùi bị nhấc lên khi kéo tạ.',
      'Ngửa người ra sau ăn gian lực.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 15,
      stepKg: 5,
      bwRatio: {
        beginner: [0.35, 0.55],
        intermediate: [0.65, 0.9],
        advanced: [0.95, 1.25],
      },
    },
  },
  'standing-calf-raise': {
    equipmentSetup:
      'Đứng trên bục máy nhón bắp chân (hoặc bục kê chân trong máy Smith); đặt phần ức bàn chân chắc lên mép bục, gót chân thả tự do.',
    breathing: 'Hít vào khi hạ gót sâu xuống dưới → thở ra khi nhón cao tối đa.',
    tipsTricks: [
      'Bí quyết lớn nhất để bắp chân to: DỪNG 1–2 GIÂY ở điểm hạ gót thấp nhất để triệt tiêu lực bật lò xo của gân Achilles!',
      'Dồn lực nhón lên qua ngón cái và ngón trỏ (không để cổ chân lật ra mép ngoài).',
    ],
    commonMistakes: [
      'Nhún nhảy nhanh như lò xo — làm 30 cái nhưng gân chịu hết, cơ bắp chân không to được.',
      'Gập đầu gối nhún phụ lực.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 20,
      stepKg: 5,
      bwRatio: {
        beginner: [0.45, 0.7],
        intermediate: [0.85, 1.2],
        advanced: [1.3, 1.8],
      },
    },
  },

  // ===================== ABS / CORE (GYM) =====================
  'cable-crunch': {
    equipmentSetup:
      'Chỉnh ròng rọc máy cáp lên cao nhất; gắn dây thừng; quỳ trên thảm cách máy ~1m và giữ cố định 2 đầu dây thừng ngay hai bên thái dương/vai.',
    breathing: 'Hít vào ở tư thế lưng thẳng → thở hết sạch hơi ra khi cuộn gập cơ bụng xuống.',
    tipsTricks: [
      'Khóa cố định mông không ngồi tụt xuống gót chân — tưởng tượng đang CUỘN LỒNG NGỰC về phía xương mu (như con tôm cuộn lại).',
      'Bài tập bụng tốt nhất để tăng tạ dần (progressive overload) giúp múi bụng dày và rõ nét ngay cả khi chưa siết khô.',
    ],
    commonMistakes: [
      'Giữ lưng thẳng đuột rồi chỉ gập khớp hông lên xuống (ăn vào cơ gập hông thay vì bụng).',
      'Dùng tay kéo dây thừng xuống bằng lực cánh tay.',
    ],
    weightProfile: {
      kind: 'cable_stack',
      minKg: 15,
      stepKg: 5,
      bwRatio: {
        beginner: [0.3, 0.45],
        intermediate: [0.5, 0.75],
        advanced: [0.8, 1.1],
      },
    },
  },
  'hanging-leg-raise': {
    equipmentSetup:
      'Đu xà đơn (có thể dùng dây quấn cổ tay straps nếu mỏi tay) hoặc dùng khung tựa khuỷu tay (Captain’s Chair) để ổn định hoàn toàn.',
    breathing: 'Hít vào khi hạ chân chậm → thở ra mạnh khi cuộn gối/chân lên cao.',
    tipsTricks: [
      'Điểm ăn tiền nằm ở 20% cuối: phải CUỘN XƯƠNG CHẬU (nhấc mông cuộn ngược về phía ngực), không chỉ nâng đùi vuông góc 90°.',
      'Mới tập hãy co gối (Hanging Knee Raise) cuộn thật chậm — hiệu quả hơn đá chân thẳng mà đung đưa.',
    ],
    commonMistakes: [
      'Đung đưa thân người trước sau lấy đà.',
      'Thả rơi chân tự do làm võng thắt lưng.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Co gối (Knee Raise)',
          detail: 'Co gối cuộn bụng trên khung tựa khuỷu hoặc xà đơn × 10–12 reps',
          warmup: '1 set Dead Hang treo xà 20s làm nóng vai & tay',
        },
        intermediate: {
          short: 'Đá chân thẳng (BW)',
          detail: 'Đu xà nâng chân thẳng quá 90° cuộn chậu × 10–15 reps',
          warmup: '1 set co gối chậm 8 cái',
        },
        advanced: {
          short: 'Toes-to-Bar / Kẹp tạ',
          detail: 'Mũi chân chạm xà (Toes-to-Bar) hoặc kẹp tạ đơn 4–8kg giữa 2 chân × 10–12 reps',
          warmup: '1 set nâng chân thẳng 8 cái',
        },
      },
    },
  },
  'ab-wheel-rollout': {
    equipmentSetup:
      'Lót thảm tập dày dưới 2 đầu gối; đặt con lăn ngay dưới vai, nắm chắc 2 tay cầm.',
    breathing: 'Hít sâu nén bụng trước khi lăn ra → thở ra khi kéo bụng cuộn về.',
    tipsTricks: [
      'Trước khi lăn, hãy hơi gù nhẹ lưng trên & siết chặt mông (cuộn chậu sau) — tư thế này bảo vệ 100% lưng dưới.',
      'Mới tập hãy quỳ đối diện bức tường cách 1m để tường làm điểm chặn an toàn, rồi lùi dần ra xa theo từng tuần.',
    ],
    commonMistakes: [
      'Để thắt lưng bị võng sụp xuống sàn khi lăn quá xa.',
      'Lùi mông sát về gót chân để nghỉ giữa mỗi rep thay vì giữ lực căng ở bụng.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Quỳ gối lăn nửa biên độ',
          detail: 'Quỳ gối lăn ra trước 50–70% tầm tay (dùng tường chặn) × 8–10 reps',
          warmup: '1 set Plank 30s kích hoạt cơ lõi',
        },
        intermediate: {
          short: 'Quỳ gối lăn full biên độ',
          detail: 'Quỳ gối lăn sát sàn full biên độ × 12–15 reps chậm kiểm soát',
          warmup: '1 set lăn ngắn 6 cái',
        },
        advanced: {
          short: 'Đứng lăn / Dừng 2s',
          detail: 'Quỳ lăn dừng 2 giây ở điểm xa nhất hoặc tập Standing Rollout × 8–12 reps',
          warmup: '1 set quỳ lăn 8 cái',
        },
      },
    },
  },

  // ===================== BODYWEIGHT / CALISTHENICS =====================
  'pull-ups': {
    equipmentSetup:
      'Chọn thanh xà đơn chắc chắn, rộng hơn vai ~1.2–1.3 lần, lòng bàn tay hướng ra trước (nếu chưa kéo được cái nào, móc dây kháng lực hoặc dùng máy Assisted Pull-Up).',
    breathing: 'Hít vào ở đáy → thở ra mạnh khi kéo ngực lên hướng về thanh xà.',
    tipsTricks: [
      'Nhìn hơi chếch lên thanh xà và tưởng tượng kéo 2 khuỷu tay hướng xuống hông thay vì cố rướn cằm lên.',
      'Nếu đang mới tập: nhảy nhẹ lên đỉnh rồi HẠ THẬT CHẬM 5 giây (Negative Pull-Up) — chỉ 3 tuần là kéo được cái đầu tiên!',
    ],
    commonMistakes: [
      'Đạp chân vung người (kipping) ăn gian lực.',
      'Chỉ hạ xuống nửa tay rồi kéo lại ngay (half rep).',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Dây trợ lực / Máy (-20kg)',
          detail: 'Dùng dây kháng lực lớn (25kg) hoặc máy Assisted (-15 đến -25kg) × 6–10 reps',
          warmup: '2 set treo xà nhún bả vai (Scapular Pull-ups) × 10 cái',
        },
        intermediate: {
          short: 'Trọng lượng cơ thể',
          detail: 'Kéo xà đơn BW sạch form full biên độ × 8–12 reps',
          warmup: '1 set 4–5 cái nhẹ hoặc Lat Pulldown nhẹ',
        },
        advanced: {
          short: 'Đeo thêm +10 đến +20kg',
          detail: 'Đeo đai tạ thêm 10–20kg × 6–10 reps (hoặc 15+ cái BW)',
          warmup: '1 set BW × 6–8 cái',
        },
      },
    },
  },
  'chin-ups': {
    equipmentSetup:
      'Nắm xà đơn rộng bằng vai, lòng bàn tay hướng ngược về phía mặt (underhand grip).',
    breathing: 'Hít vào khi duỗi tay hoàn toàn → thở ra khi kéo cằm vượt thanh xà.',
    tipsTricks: [
      'Dễ hơn Pull-Ups ~20% vì bắp tay trước tham gia mạnh — cực tuyệt để xây đồng thời cả xô dưới và tay trước to dày.',
      'Giữ 1 giây ở đỉnh và hạ chậm 3 giây để cảm nhận bắp tay trước căng tối đa.',
    ],
    commonMistakes: [
      'Gù tròn vai ở đỉnh chuyển động.',
      'Không duỗi hết tay ở điểm đáy.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Dây trợ lực / Negative',
          detail: 'Dây kháng lực trung bình hoặc hạ chậm 4s (Negative) × 6–8 reps',
          warmup: '1 set treo xà 20s + xoay khớp cổ tay/vai',
        },
        intermediate: {
          short: 'Trọng lượng cơ thể',
          detail: 'Chin-Ups BW sạch form × 8–12 reps',
          warmup: '1 set 5 cái chậm',
        },
        advanced: {
          short: 'Đeo thêm +10 đến +25kg',
          detail: 'Đeo đai tạ +10–25kg × 6–10 reps',
          warmup: '1 set BW × 6–8 cái',
        },
      },
    },
  },
  'inverted-row': {
    equipmentSetup:
      'Đặt thanh đòn trong máy Smith hoặc khung xà thấp cao ngang thắt lưng (thanh càng cao càng nhẹ, càng thấp càng nặng); nằm ngửa bên dưới nắm thanh rộng hơn vai.',
    breathing: 'Hít vào khi hạ người thẳng tay → thở ra khi kéo ngực chạm thanh.',
    tipsTricks: [
      'Siết cứng cơ bụng và mông để toàn thân thẳng như tấm ván suốt quá trình kéo.',
      'Co gối đạp bàn chân phẳng xuống sàn sẽ dễ hơn; duỗi thẳng chân hoặc kê chân lên ghế sẽ tăng độ khó cực mạnh.',
    ],
    commonMistakes: [
      'Xệ võng hông xuống sàn khi mệt.',
      'Ngửa cổ rướn cằm thay vì kéo phần ngực chạm thanh.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Thanh cao / Co gối',
          detail: 'Thanh ngang bụng + co gối đặt chân phẳng × 10–15 reps',
          warmup: '1 set đứng kéo nhẹ 10 cái',
        },
        intermediate: {
          short: 'Thân thẳng duỗi chân',
          detail: 'Thanh ngang hông + duỗi thẳng chân chạm gót × 12–15 reps',
          warmup: '1 set co gối 8 cái',
        },
        advanced: {
          short: 'Kê chân lên ghế / Đeo balo',
          detail: 'Kê gót chân lên ghế cao ngang thanh + balo 10kg × 10–15 reps',
          warmup: '1 set chân trên sàn 10 cái',
        },
      },
    },
  },
  'push-ups': {
    equipmentSetup:
      'Tập trên sàn phẳng hoặc dùng cặp tay cầm chống đẩy (Push-up bars) để sâu hơn và đỡ đau cổ tay; đặt 2 tay rộng hơn vai 1 chút.',
    breathing: 'Hít vào khi hạ ngực gần chạm sàn → thở ra mạnh khi đẩy thẳng người lên.',
    tipsTricks: [
      'Xoay nhẹ khuỷu tay hướng về phía chân (góc ~45° tạo hình mũi tên ↑, KHÔNG tạo hình chữ T) để bảo vệ khớp vai và ăn ngực tốt hơn.',
      'Khi đã làm gọn 25 cái dễ dàng, hãy chuyển sang Decline Push-Ups hoặc đeo balo sách/tạ để tiếp tục tăng cơ.',
    ],
    commonMistakes: [
      'Võng lưng dưới (xệ bụng) hoặc chổng mông quá cao.',
      'Chống đẩy nhanh nửa biên độ, ngực cách sàn cả gang tay.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Kê tay ghế / Chuẩn sàn',
          detail: 'Chống tay lên bục/ghế cao hoặc sàn chuẩn form × 10–15 reps',
          warmup: 'Xoay khớp cổ tay & vai 60 giây',
        },
        intermediate: {
          short: 'Chuẩn sàn full biên độ',
          detail: 'Chống đẩy chạm ngực sát sàn, hạ 2s × 15–25 reps',
          warmup: '1 set 10 cái nhẹ',
        },
        advanced: {
          short: 'Đeo balo +10–20kg / Tay cầm',
          detail: 'Đeo balo tạ 10–20kg hoặc dùng tay cầm hạ sâu + dừng 1s đáy × 12–20 reps',
          warmup: '1 set 12 cái không tạ',
        },
      },
    },
  },
  'decline-push-ups': {
    equipmentSetup:
      'Kê mũi chân lên ghế/giường hoặc bậc thang cao 35–50cm; đặt 2 bàn tay trên sàn rộng hơn vai 1 chút.',
    breathing: 'Hít vào khi hạ ngực trên gần chạm sàn → thở ra khi đẩy lên.',
    tipsTricks: [
      'Chân kê càng cao góc dốc càng lớn, áp lực dồn mạnh lên ngực trên và vai trước giống hệt Incline Bench Press tại phòng gym.',
      'Siết chặt cơ bụng & mông suốt hiệp để thắt lưng không bị võng.',
    ],
    commonMistakes: [
      'Kê chân quá cao (trên 70cm) làm chuyển hoàn toàn sang bài vai.',
      'Cúi đầu nhìn mũi chân làm mất độ thẳng cột sống.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Kê bậc thấp 25cm',
          detail: 'Kê chân bậc thấp 20–30cm × 8–12 reps',
          warmup: '1 set Push-ups thường 10 cái',
        },
        intermediate: {
          short: 'Kê ghế 45cm',
          detail: 'Kê chân lên ghế phẳng 45cm × 12–18 reps',
          warmup: '1 set Push-ups thường 12 cái',
        },
        advanced: {
          short: 'Kê ghế + Balo 10kg',
          detail: 'Kê ghế 50cm + đeo balo 10–15kg hoặc hạ chậm 3s × 12–15 reps',
          warmup: '1 set Decline không tạ 10 cái',
        },
      },
    },
  },
  'diamond-push-ups': {
    equipmentSetup:
      'Đặt 2 bàn tay sát nhau dưới vùng giữa ngực sao cho 2 ngón cái và 2 ngón trỏ gần chạm nhau tạo hình kim cương.',
    breathing: 'Hít vào khi hạ ngực gần chạm mu bàn tay → thở ra khi đẩy lên siết tay sau.',
    tipsTricks: [
      'Nếu thấy cấn cổ tay khi đặt 2 tay dính khít, chỉ cần tách 2 tay cách nhau ~5cm (Close-Grip Push-Up) vẫn ăn tay sau y hệt mà êm khớp hơn.',
      'Khép chặt khuỷu tay hướng về phía sau thân người.',
    ],
    commonMistakes: [
      'Đặt tay quá cao ngang mặt/cằm gây áp lực lớn lên khớp vai & cổ tay.',
      'Banh khuỷu tay sang ngang 90°.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Quỳ gối / Tay hẹp 10cm',
          detail: 'Chống đẩy tay hẹp quỳ gối hoặc kê tay bậc thấp × 8–12 reps',
          warmup: 'Xoay cổ tay & 1 set Push-ups 8 cái',
        },
        intermediate: {
          short: 'Chuẩn sàn (BW)',
          detail: 'Diamond Push-ups thẳng chân × 10–15 reps',
          warmup: '1 set Push-ups thường 10 cái',
        },
        advanced: {
          short: 'Hạ 3s / Kê chân cao',
          detail: 'Diamond Push-ups hạ chậm 3s hoặc kê chân ghế × 12–18 reps',
          warmup: '1 set Diamond nhanh 8 cái',
        },
      },
    },
  },
  'pike-push-ups': {
    equipmentSetup:
      'Vào tư thế chống đẩy rồi bước chân gần tay đẩy hông cao tạo hình chữ V ngược (mông cao nhất); đặt 2 tay rộng hơn vai.',
    breathing: 'Hít vào khi hạ đỉnh đầu tiến về phía trước 2 bàn tay → thở ra khi đẩy ngược về chữ V.',
    tipsTricks: [
      'QUAN TRỌNG: Đỉnh đầu phải hạ VỀ PHÍA TRƯỚC đường nối 2 bàn tay (tạo hình tam giác đều với 2 tay), không hạ thẳng giữa 2 tay!',
      'Kê mũi chân lên ghế sẽ biến thành Elevated Pike Push-Up siêu nặng giống đẩy vai tạ đòn.',
    ],
    commonMistakes: [
      'Hạ đầu ngay giữa 2 bàn tay khiến khuỷu tay bị bung ngang và không ăn vào vai.',
      'Bắt đầu khi hông quá thấp giống chống đẩy thường.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Chân sàn hơi chùng gối',
          detail: 'Pike Push-ups chân trên sàn (chùng nhẹ gối nếu căng gân khoeo) × 8–10 reps',
          warmup: 'Xoay khớp vai & cổ tay kỹ 60s',
        },
        intermediate: {
          short: 'Chân thẳng / Tay cầm',
          detail: 'Pike Push-ups chân thẳng full sâu × 10–14 reps',
          warmup: '1 set 6 cái nhẹ',
        },
        advanced: {
          short: 'Kê chân lên ghế cao',
          detail: 'Elevated Pike Push-ups chân kê ghế 45cm × 8–12 reps',
          warmup: '1 set Pike trên sàn 8 cái',
        },
      },
    },
  },
  'bench-dips': {
    equipmentSetup:
      'Chọn ghế phẳng cố định không trượt; ngồi mép ghế đặt 2 tay sát 2 bên hông (ngón tay hướng về trước), trượt mông ra khỏi mép ghế.',
    breathing: 'Hít vào khi hạ mông trượt sát mép ghế → thở ra khi đẩy thẳng tay lên.',
    tipsTricks: [
      'Giữ lưng càng sát mép ghế càng tốt — lưng càng xa ghế càng dễ gây đau khớp vai trước.',
      'Co gối 90° cho dễ, duỗi thẳng chân cho vừa, hoặc đặt 1 bánh tạ 10–15kg lên đùi cho nặng.',
    ],
    commonMistakes: [
      'Hạ hông quá sâu (khuỷu tay gập nhỏ hơn 85°) gây chèn ép bao khớp vai.',
      'Dang 2 khuỷu tay rộng sang 2 bên.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: 'Co gối đặt sàn',
          detail: 'Co gối 90° bàn chân phẳng sàn × 12–15 reps',
          warmup: 'Xoay vai & khuỷu tay 30s',
        },
        intermediate: {
          short: 'Duỗi thẳng chân',
          detail: 'Duỗi thẳng 2 chân chạm gót × 15–20 reps',
          warmup: '1 set co gối 10 cái',
        },
        advanced: {
          short: 'Kê chân ghế + Tạ đùi 10–20kg',
          detail: 'Kê gót lên ghế đối diện + đặt bánh tạ 10–20kg lên đùi × 12–15 reps',
          warmup: '1 set không tạ 12 cái',
        },
      },
    },
  },
  'bodyweight-squat': {
    equipmentSetup:
      'Đứng trên mặt phẳng vững, chân rộng ngang vai, mũi chân chếch mở 15–20°, hai tay đưa trước ngực giữ thăng bằng.',
    breathing: 'Hít vào khi hạ chậm 3 giây xuống sâu → thở ra khi đạp đứng lên.',
    tipsTricks: [
      'Để bài không tạ vẫn kích thích tăng cơ đùi: áp dụng nhịp Tempo 3-1-1 (hạ 3 giây, dừng 1 giây ở đáy, đạp lên 1 giây).',
      'Giữ toàn bộ lòng bàn chân bám đất, đầu gối luôn mở theo hướng mũi chân.',
    ],
    commonMistakes: [
      'Bật lên xuống quá nhanh mất kiểm soát cơ.',
      'Nhón gót chân lên khỏi sàn.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: '15–20 cái chuẩn form',
          detail: 'Air Squat xuống sâu song song sàn × 15–20 reps',
          warmup: 'Xoay khớp gối & cổ chân 45s',
        },
        intermediate: {
          short: '20–25 cái Tempo 3-1-1',
          detail: 'Hạ chậm 3s dừng 1s đáy × 20–25 reps',
          warmup: '1 set 12 cái nhịp thường',
        },
        advanced: {
          short: '30 cái / Đeo balo 15kg',
          detail: 'Đeo balo nặng 10–15kg hoặc chuyển sang Pistol Squat hỗ trợ × 12–20 reps',
          warmup: '1 set 15 cái không tạ',
        },
      },
    },
  },
  'bw-split-squat': {
    equipmentSetup:
      'Đứng cách ghế/giường khoảng 2–3 bàn chân, gác mu bàn chân sau lên ghế, hai tay chống hông hoặc đưa trước ngực.',
    breathing: 'Hít vào khi hạ chậm 3 giây → thở ra khi đạp mạnh chân trước đứng lên.',
    tipsTricks: [
      '85% trọng lượng nằm ở chân trụ trước — tưởng tượng chân sau chỉ đặt hờ để giữ thăng bằng.',
      'Tại nhà muốn tăng độ khó: ôm bình nước 5–10L hoặc đeo balo nặng trên lưng.',
    ],
    commonMistakes: [
      'Đầu gối chân trước bị sụp đổ vào phía trong.',
      'Bước chân quá gần khiến gót chân bị nhấc khỏi sàn.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: '8–10 cái / mỗi chân',
          detail: 'Không tạ, 1 tay vịn nhẹ tường nếu cần × 8–10 reps mỗi chân',
          warmup: '1 set Air Squat 10 cái',
        },
        intermediate: {
          short: '12–15 cái Tempo chậm',
          detail: 'Hạ chậm 3s dừng 1s đáy × 12–15 reps mỗi chân',
          warmup: '1 set 6 cái mỗi chân',
        },
        advanced: {
          short: 'Đeo balo +10–15kg',
          detail: 'Đeo balo nặng hoặc cầm tạ 10–15kg × 12–15 reps mỗi chân',
          warmup: '1 set không tạ 8 cái mỗi chân',
        },
      },
    },
  },
  'jump-squats': {
    equipmentSetup:
      'Tập trên thảm hoặc mang giày thể thao có đệm êm để bảo vệ khớp gối và cổ chân.',
    breathing: 'Hít vào khi hạ squat → thở ra bùng nổ khi bật nhảy lên cao.',
    tipsTricks: [
      'Tiếp đất thật êm không phát ra tiếng động lớn: chạm mũi chân trước → lăn xuống gót → chùng gối hấp thụ lực ngay lập tức.',
      'Vung 2 tay ra sau khi xuống và đánh mạnh lên trên khi bật nhảy để tạo sức bùng nổ.',
    ],
    commonMistakes: [
      'Tiếp đất bằng gót chân cứng đơ gây chấn động khớp gối.',
      'Chụm 2 gối vào nhau lúc hạ cánh.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: '10–12 cái bật vừa',
          detail: 'Bật nhảy vừa phải tiếp đất thật êm × 10–12 reps',
          warmup: '1 set Air Squat 12 cái làm nóng gối',
        },
        intermediate: {
          short: '15–18 cái liên tục',
          detail: 'Bật cao bùng nổ liên tục × 15–18 reps, nghỉ 60s',
          warmup: '1 set Air Squat 15 cái',
        },
        advanced: {
          short: '20 cái / Tuck Jump',
          detail: '20 Jump Squats bùng nổ tối đa hoặc co gối trên không, nghỉ 45s',
          warmup: '1 set 10 bật nhảy nhẹ',
        },
      },
    },
  },
  'glute-bridge': {
    equipmentSetup:
      'Nằm ngửa trên thảm, 1 chân co gối bàn chân đặt phẳng cách mông ~1 gang tay, chân kia duỗi thẳng hoặc co nhẹ trên không.',
    breathing: 'Hít vào ở đáy → thở ra mạnh khi đạp gót chân đẩy hông lên cao tối đa.',
    tipsTricks: [
      'Giữ siết mông 2 giây trên đỉnh và hơi cuộn xương chậu để ăn sâu vào mông & đùi sau, không ăn vào thắt lưng.',
      'Đặt bàn chân hơi xa mông hơn 5cm sẽ tăng độ ăn vào đùi sau rõ rệt.',
    ],
    commonMistakes: [
      'Ưỡn cong quá mức lưng dưới khi cố đẩy hông quá cao.',
      'Để 2 bên hông bị nghiêng lệch xuống sàn.',
    ],
    weightProfile: {
      kind: 'bodyweight',
      levelPresets: {
        beginner: {
          short: '2 chân / 1 chân 10 cái',
          detail: 'Bắt đầu bằng Glute Bridge 2 chân (15 cái) hoặc 1 chân × 10 reps mỗi bên',
          warmup: '10 nhịp xoay hông nằm ngửa',
        },
        intermediate: {
          short: '1 chân × 15 cái (giữ 1s)',
          detail: '1 chân giữ siết 1 giây đỉnh × 15 reps mỗi chân',
          warmup: '1 set 2 chân 12 cái',
        },
        advanced: {
          short: 'Kê chân bục + Tạ hông',
          detail: 'Kê chân lên ghế thấp + đặt tạ đơn/balo 10–15kg lên hông × 12–15 reps/chân',
          warmup: '1 set 1 chân không tạ 10 cái',
        },
      },
    },
  },
  'plank-hold': {
    equipmentSetup:
      'Lót thảm dưới khuỷu tay; đặt 2 khuỷu tay thẳng đứng ngay dưới khớp vai, 2 cẳng tay song song hoặc đan nhẹ.',
    breathing: 'Hít thở đều và nông bằng mũi/miệng — tuyệt đối KHÔNG nín thở.',
    tipsTricks: [
      'RKC Plank trick: chủ động siết chặt mông, kéo nhẹ khuỷu tay hướng về mũi chân (tạo lực kéo tĩnh) — 30 giây kiểu này phê bằng 2 phút Plank thường!',
      'Mắt nhìn xuống khoảng giữa 2 bàn tay để cổ thẳng hàng cột sống.',
    ],
    commonMistakes: [
      'Xệ võng lưng dưới gây đau thắt lưng (dừng ngay khi thấy lưng bắt đầu võng).',
      'Chổng mông lên quá cao để đỡ mỏi bụng.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: '30–45 giây × 3 set',
          detail: 'Giữ form thẳng tắp 30–45 giây × 3 hiệp, nghỉ 45s',
          warmup: 'Cat-Cow giãn cột sống 30 giây',
        },
        intermediate: {
          short: '60 giây × 3 set',
          detail: 'Plank siết cứng mông & bụng 60 giây × 3 hiệp, nghỉ 45s',
          warmup: 'Plank nhẹ 15 giây kiểm tra form',
        },
        advanced: {
          short: '60s RKC / Đặt tạ lưng 10kg',
          detail: 'RKC Plank siết tối đa 60s hoặc đặt bánh tạ 10kg lên lưng × 3 hiệp',
          warmup: 'Plank nhẹ 20 giây',
        },
      },
    },
  },
  'hollow-body-hold': {
    equipmentSetup:
      'Nằm ngửa trên thảm tập; ép chặt toàn bộ vùng thắt lưng dính xuống sàn (không nhét vừa ngón tay xuống dưới lưng).',
    breathing: 'Thở đều từng nhịp ngắn trong lúc vẫn giữ thành bụng siết chặt.',
    tipsTricks: [
      'Quy tắc vàng: ngay khi thắt lưng bắt đầu nhấc khỏi sàn, hãy nâng 2 chân cao hơn hoặc co nhẹ 1 gối lại để giữ an toàn tuyệt đối.',
      'Duỗi 2 tay thẳng qua đầu (sát tai) sẽ khó hơn rất nhiều so với đặt 2 tay dọc bên hông.',
    ],
    commonMistakes: [
      'Để hở thắt lưng khỏi sàn khi hạ chân quá thấp.',
      'Gồng cứng cổ rướn cằm quá mạnh gây mỏi cổ.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: 'Co gối 20–30 giây',
          detail: 'Tuck Hollow Hold (co gối 90°, tay xuôi hông) × 20–30s × 3 set',
          warmup: 'Dead Bug chậm 10 cái mỗi bên',
        },
        intermediate: {
          short: 'Chân thẳng 35–45 giây',
          detail: 'Duỗi thẳng 2 chân góc 45°, tay xuôi hoặc qua đầu × 35–45s × 3 set',
          warmup: 'Tuck Hollow 15 giây',
        },
        advanced: {
          short: 'Full Hollow 60s / Rocking',
          detail: 'Tay thẳng qua đầu, chân cách sàn 15cm giữ 60s (hoặc Hollow Rocks) × 3 set',
          warmup: 'Hollow 20 giây',
        },
      },
    },
  },
  'mountain-climbers': {
    equipmentSetup:
      'Vào tư thế Plank cao (chống đẩy) trên thảm chống trượt, 2 cổ tay đặt thẳng đứng dưới 2 vai.',
    breathing: 'Thở nhịp nhanh đều theo từng bước kéo gối (2 nhịp kéo hít, 2 nhịp kéo thở).',
    tipsTricks: [
      'Muốn ăn bụng sâu hơn: kéo chậm có kiểm soát và hướng gối chạm sát khuỷu tay; muốn đốt mỡ mạnh: tăng tốc đều liên tục 30–40 giây.',
      'Giữ mông thấp ngang vai, không nhún hông nhảy lên trời.',
    ],
    commonMistakes: [
      'Chổng mông cao hình chữ V làm mất lực căng vào bụng.',
      'Đẩy vai lùi ra sau cổ tay gây đau cổ tay.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: '25–30 giây × 3 set',
          detail: 'Nhịp vừa chắc form 25–30 giây × 3 hiệp, nghỉ 45s',
          warmup: 'Plank cao giữ 20s',
        },
        intermediate: {
          short: '40 giây × 3–4 set',
          detail: 'Tốc độ nhanh ổn định 40 giây × 3–4 hiệp, nghỉ 35–45s',
          warmup: 'Kéo gối chậm 10 cái mỗi bên',
        },
        advanced: {
          short: '50–60 giây tốc độ cao',
          detail: 'Tốc độ sprint 50–60 giây × 4 hiệp, nghỉ 30s',
          warmup: 'Kéo gối vừa 20 giây',
        },
      },
    },
  },
  burpees: {
    equipmentSetup:
      'Dọn khoảng trống ~2m² trên sàn/thảm, đi giày thể thao hoặc tập chân trần trên thảm chống trượt.',
    breathing: 'Hít vào khi ngồi xuống → thở mạnh khi đẩy người bật nhảy lên.',
    tipsTricks: [
      'Nếu mới tập hoặc nặng cân: thay bật nhảy chân ra sau bằng bước từng chân (Step-back Burpee) để bảo vệ khớp gối & lưng dưới.',
      'Chia nhịp đều đặn (vd: 1 cái mỗi 3 giây) thay vì đốt hết sức ở 10 giây đầu.',
    ],
    commonMistakes: [
      'Để sụp võng thắt lưng khi bật chân ra sau vào tư thế plank.',
      'Tiếp đất quá mạnh bằng gót chân.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: '8–10 cái (Bước chân)',
          detail: 'Step-back Burpee (bước chân, không cần hít đất) × 8–10 reps × 3 hiệp',
          warmup: 'Air Squat 10 cái + Jumping Jacks 30s',
        },
        intermediate: {
          short: '12–15 cái / 30 giây',
          detail: 'Full Burpee liên tục 30 giây (12–15 cái) × 4 hiệp, nghỉ 45–60s',
          warmup: 'Jumping Jacks 45s + 5 cái nhẹ',
        },
        advanced: {
          short: '45 giây Chest-to-Floor',
          detail: 'Ngực chạm sàn (Chest-to-Floor Burpee) 45 giây × 4–5 hiệp, nghỉ 45s',
          warmup: 'Jumping Jacks 60s + 6 cái nhẹ',
        },
      },
    },
  },

  // ===================== CARDIO & CONDITIONING =====================
  'incline-treadmill-walk': {
    equipmentSetup:
      'Lên máy chạy bộ, kẹp dây an toàn nếu cần; chỉnh độ dốc (Incline) lên 8–12% trước, sau đó tăng tốc độ từ từ lên 4.2–5.2 km/h.',
    breathing: 'Hít thở sâu tự nhiên bằng mũi/miệng — kiểm tra Zone 2 bằng cách bạn vẫn nói được 1 câu ngắn mà không hụt hơi.',
    tipsTricks: [
      'TUYỆT ĐỐI KHÔNG vịn tay vào thanh máy! Vịn tay làm giảm tới 30–40% lượng calo đốt và làm sai tư thế bước.',
      'Bài Cardio tốt nhất cho nam tập gym: đốt mỡ cực hiệu quả (nhịp tim 125–140 bpm) mà hoàn toàn không gây đau mỏi cơ ảnh hưởng ngày tập chân.',
    ],
    commonMistakes: [
      'Nắm chặt 2 tay vào tay vịn rồi ngả người ra sau.',
      'Đặt tốc độ quá nhanh phải chạy bước nhỏ lỡ sang Zone 4.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: 'Dốc 8% • 4.2 km/h • 15–20p',
          detail: 'Độ dốc 8%, tốc độ 4.0–4.5 km/h liên tục 15–20 phút (không vịn tay)',
          warmup: '3 phút đi bộ phẳng 4.0 km/h',
        },
        intermediate: {
          short: 'Dốc 10–12% • 4.8 km/h • 25p',
          detail: 'Độ dốc 10–12%, tốc độ 4.6–5.0 km/h liên tục 25 phút (~250 kcal)',
          warmup: '3 phút đi bộ dốc 5%',
        },
        advanced: {
          short: 'Dốc 12–15% • 5.2 km/h • 30p',
          detail: 'Công thức 12-3-30 nâng cấp: dốc 12–15%, tốc độ 5.0–5.5 km/h trong 30 phút',
          warmup: '3 phút đi bộ dốc 6%',
        },
      },
    },
  },
  'treadmill-hiit-sprints': {
    equipmentSetup:
      'Đặt độ dốc máy chạy 1–2% (mô phỏng lực cản gió ngoài trời); khởi động đi bộ & chạy nhẹ 5 phút; nắm rõ nút tăng/giảm tốc nhanh trên máy.',
    breathing: 'Thở nhịp 2 bước hít – 2 bước thở khi chạy nước rút; hít sâu hạ nhịp tim lúc đi bộ nghỉ.',
    tipsTricks: [
      'Nếu máy tăng/giảm tốc chậm, bạn có thể nắm 2 tay vịn nhảy nhẹ 2 chân ra 2 bệ bên cạnh để nghỉ (cẩn thận trượt!) hoặc chỉ giảm tốc xuống 5 km/h.',
      'Chỉ cần 15–20 phút HIIT là đủ kích hoạt hiệu ứng đốt calo sau tập (EPOC) — đừng tập quá 25 phút.',
    ],
    commonMistakes: [
      'Bỏ qua 5 phút khởi động rất dễ rách cơ đùi sau (hamstring strain).',
      'Sải bước quá dài đập gót chân mạnh lên băng chuyền.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: '6 hiệp • 20s 10km/h / 70s đi bộ',
          detail: '6 hiệp: 20s chạy nhanh 10–11 km/h xen kẽ 70s đi bộ 4.5 km/h',
          warmup: '5 phút đi bộ nhanh & chạy nhẹ 7 km/h',
        },
        intermediate: {
          short: '8 hiệp • 30s 13km/h / 60s đi bộ',
          detail: '8 hiệp: 30s chạy 12–14 km/h xen kẽ 60s đi bộ hồi phục',
          warmup: '5 phút chạy nhẹ 8 km/h',
        },
        advanced: {
          short: '10 hiệp • 30s 15+km/h / 45s nghỉ',
          detail: '10 hiệp: 30s nước rút 15–17 km/h xen kẽ 45s đi bộ/chạy chậm',
          warmup: '5 phút chạy nhẹ + 2 nhịp tăng tốc ngắn',
        },
      },
    },
  },
  'outdoor-zone2-run': {
    equipmentSetup:
      'Mang giày chạy bộ có đệm tốt; chọn cung đường phẳng ít ngã tư; theo dõi nhịp tim trên đồng hồ hoặc dùng "bài test nói chuyện".',
    breathing: 'Nhịp 3 bước hít – 3 bước thở đều đặn, thả lỏng vai và hàm.',
    tipsTricks: [
      'Đừng ngại chạy chậm (pace 7:00–8:00/km) — chạy Zone 2 chậm mới xây được hệ tim mạch nền và đốt mỡ bền mà không kiệt sức.',
      'Tăng tần số bước chân (cadence ~165–175 bước/phút) bước ngắn gọn sẽ êm đầu gối hơn nhiều.',
    ],
    commonMistakes: [
      'Chạy quá nhanh ở 1km đầu rồi thở dốc phải dừng giữa chừng.',
      'Không giãn cơ bắp chân và đùi sau khi dừng chạy.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: '20 phút • Pace 7:30–8:30',
          detail: 'Chạy chậm xen đi bộ (vd 3p chạy / 1p đi bộ) tổng 20–25 phút',
          warmup: '5 phút đi bộ nhanh + xoay cổ chân/gối',
        },
        intermediate: {
          short: '30 phút • Pace 6:30–7:15',
          detail: 'Chạy đều liên tục 4–5 km giữ nhịp tim Zone 2 (~135–145 bpm)',
          warmup: '3 phút đi bộ nhanh & nâng cao đùi tại chỗ',
        },
        advanced: {
          short: '40–45 phút • Pace 5:30–6:15',
          detail: 'Chạy bền 6–8 km giữ nhịp đều thoải mái',
          warmup: '5 phút chạy cực nhẹ',
        },
      },
    },
  },
  'assault-bike-hiit': {
    equipmentSetup:
      'Chỉnh yên xe cao ngang xương hông khi đứng cạnh (khi ngồi đạp ở điểm thấp nhất, đầu gối hơi chùng nhẹ ~10–15°, không thẳng cứng).',
    breathing: 'Hít thở sâu mạnh theo nhịp đẩy/kéo tay và đạp chân.',
    tipsTricks: [
      'Lựa chọn số 1 cho người nặng cân (>85kg) hoặc đau gối muốn tập HIIT đốt mỡ cực mạnh vì KHÔNG có lực va đập lên khớp gối.',
      'Ở máy Air Bike có tay cầm, hãy đẩy/kéo tay phối hợp 40% lực cùng chân để nhân đôi lượng calo tiêu thụ.',
    ],
    commonMistakes: [
      'Chỉnh yên quá thấp khiến đầu gối gập sâu gây đau mặt trước khớp gối.',
      'Gù lưng trên quá nhiều khi đạp nhanh.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: '6 hiệp • 20s nhanh / 60s nhẹ',
          detail: '6 hiệp: 20s đạp mạnh (75–80% sức) xen kẽ 60s đạp nhẹ hồi phục',
          warmup: '3 phút đạp nhẹ làm nóng chân',
        },
        intermediate: {
          short: '8 hiệp • 30s nhanh / 45s nhẹ',
          detail: '8 hiệp: 30s đạp bứt tốc (85% sức) xen kẽ 45s đạp nhẹ',
          warmup: '3 phút đạp nhẹ tăng dần kháng lực',
        },
        advanced: {
          short: '10 hiệp Tabata • 20s max / 40s nhẹ',
          detail: '10 hiệp: 20s đạp tối đa 95% sức (15–20 kcal/hiệp) xen 40s đạp thả lỏng',
          warmup: '4 phút đạp nhẹ + 2 cú tăng tốc 5s',
        },
      },
    },
  },
  'rowing-machine-intervals': {
    equipmentSetup:
      'Chỉnh mức cản gió (Damper) ở số 4–6 (KHÔNG kéo lên số 10 như nhiều người lầm tưởng!); siết dây đai bàn chân ngang phần rộng nhất của bàn chân.',
    breathing: 'Thở ra dứt khoát lúc kéo tay về ngực → hít vào khi trượt người về trước.',
    tipsTricks: [
      'Nhớ thần chú 60-20-20: 60% lực từ ĐẠP CHÂN → 20% ngả nhẹ lưng → 20% kéo tay về chân ngực. Trả về theo thứ tự NGƯỢC LẠI (tay → lưng → gối).',
      'Theo dõi nhịp chèo (stroke rate) khoảng 24–28 s/m mạnh và sâu thay vì kéo nhanh nông.',
    ],
    commonMistakes: [
      'Đặt damper mức 10 làm nặng lưng dưới và hỏng kỹ thuật.',
      'Gập tay kéo sớm trước khi đạp thẳng chân.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: '4 hiệp × 250m (nghỉ 60s)',
          detail: 'Damper mức 4–5: 4 hiệp chèo 250m (~1 phút/hiệp), nghỉ 60s',
          warmup: '3 phút chèo chậm rèn nhịp chân-lưng-tay',
        },
        intermediate: {
          short: '5 hiệp × 350m (nghỉ 60s)',
          detail: 'Damper mức 5–6: 5 hiệp chèo nhanh 350m (pace ~2:00/500m), nghỉ 60s',
          warmup: '3 phút chèo nhẹ',
        },
        advanced: {
          short: '5 hiệp × 500m (nghỉ 75s)',
          detail: 'Damper mức 5–6: 5 hiệp 500m dưới 1:50/hiệp, nghỉ 75s',
          warmup: '4 phút chèo nhẹ + 5 nhịp kéo mạnh',
        },
      },
    },
  },
  'stairmaster-climb': {
    equipmentSetup:
      'Bước lên bậc thang, khởi động ở Level 3–4 trong 2 phút rồi tăng dần lên Level mục tiêu; đứng thẳng ngực mở.',
    breathing: 'Hít thở sâu đều bằng bụng, giữ nhịp bước ổn định.',
    tipsTricks: [
      'Đặt CẢ BÀN CHÂN (nhất là gót chân) lên bậc thang thay vì chỉ kiễng mũi chân — vừa đỡ căng bắp chân vừa đốt mỡ và kích hoạt cơ mông cực mạnh.',
      'Chỉ chạm hờ đầu ngón tay lên thanh vịn để giữ thăng bằng, KHÔNG tì khuỷu tay gánh trọng lượng.',
    ],
    commonMistakes: [
      'Chống cả 2 khuỷu tay nằm bò lên bảng điều khiển.',
      'Đặt Level quá cao phải bước thật nhanh bằng mũi chân.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: 'Level 4–5 • 12–15 phút',
          detail: 'Leo đều Level 4–5 trong 12–15 phút, đặt cả bàn chân lên bậc',
          warmup: '2 phút Level 3',
        },
        intermediate: {
          short: 'Level 6–8 • 20 phút',
          detail: 'Leo đều Level 6–8 trong 20 phút (~220–260 kcal), không tì tay',
          warmup: '2 phút Level 4',
        },
        advanced: {
          short: 'Level 9–11 • 25 phút',
          detail: 'Leo liên tục Level 9–11 (hoặc bỏ cách 1 bậc 3 phút cuối) trong 25 phút',
          warmup: '3 phút Level 5',
        },
      },
    },
  },
  'jump-rope-intervals': {
    equipmentSetup:
      'Chỉnh độ dài dây: giẫm 1 chân lên giữa dây, kéo 2 tay cầm lên đến ngang nách/ngực là chuẩn; nhảy trên thảm cao su hoặc sàn gỗ.',
    breathing: 'Thở nhẹ đều theo nhịp nhảy, thả lỏng vai và cổ.',
    tipsTricks: [
      'Chỉ bật cao 2–3cm vừa đủ dây lọt qua mũi chân — nhảy càng thấp càng bền, ít đau ống chân (shin splints).',
      'Khép khuỷu tay sát 2 bên sườn và chỉ xoay bằng cổ tay (vẽ vòng tròn nhỏ).',
    ],
    commonMistakes: [
      'Nhảy quá cao co gót chân về mông tốn sức gấp đôi.',
      'Dang rộng cánh tay vung cả bờ vai làm dây bị ngắn lại và vấp liên tục.',
    ],
    weightProfile: {
      kind: 'cardio',
      levelPresets: {
        beginner: {
          short: '6 hiệp • 45s nhảy / 45s nghỉ',
          detail: '6 hiệp: 45 giây nhảy nhịp đều (vấp cứ tiếp tục) xen 45s nghỉ',
          warmup: 'Xoay cổ chân & bật nhẹ tại chỗ không dây 30s',
        },
        intermediate: {
          short: '8 hiệp • 90s nhảy / 30s nghỉ',
          detail: '8 hiệp: 90 giây nhảy liên tục xen kẽ 30 giây nghỉ (~15 phút)',
          warmup: '1 phút nhảy chậm',
        },
        advanced: {
          short: '10 hiệp • 2p nhanh / 30s nghỉ',
          detail: '10 hiệp: 2 phút nhịp nhanh hoặc chạy bộ tại chỗ (boxer step) xen 30s nghỉ',
          warmup: '2 phút nhảy đều',
        },
      },
    },
  },
  'kettlebell-swings': {
    equipmentSetup:
      'Đặt 1 quả tạ ấm (Kettlebell) trên sàn phía trước mũi chân ~30cm; đứng chân rộng hơn vai một chút, gập hông nắm chắc quai tạ.',
    breathing: 'Hít vào khi tạ lùi giữa 2 đùi → thở mạnh "HẮT" khi đẩy hông bùng nổ vung tạ lên.',
    tipsTricks: [
      'Tưởng tượng bạn đang đẩy quả tạ lùi vào giữa 2 đùi như chuyền bóng bầu dục, rồi BÚNG HÔNG thật nhanh đứng thẳng — 2 cánh tay chỉ như sợi dây nối, không dùng vai nâng tạ!',
      'Đứng thẳng siết cứng mông & bụng ở đỉnh khi tạ lên ngang tầm ngực.',
    ],
    commonMistakes: [
      'Ngồi xổm (Squat) lên xuống thay vì gập hông (Hip Hinge).',
      'Ngả lưng ra sau quá mức khi tạ lên đỉnh gây đau thắt lưng.',
    ],
    weightProfile: {
      kind: 'kettlebell',
      minKg: 8,
      stepKg: 4,
      bwRatio: {
        beginner: [0.14, 0.2],
        intermediate: [0.22, 0.3],
        advanced: [0.32, 0.42],
      },
    },
  },
};

export interface ComputedWeightRecommendation {
  shortBadge: string; // e.g. "~40–50kg" or "~12–16kg/tay" or "Dốc 10% • 25p"
  warmupText: string;
  workingWeightText: string;
  plateBreakdown?: string; // e.g. "Thanh đòn 20kg + mỗi bên lắp 10–15kg"
  suggestedNumericWeight?: number; // Midpoint weight for 1-tap auto-fill in Active Workout
  practicalScenario: string; // Real-world 1-session walkthrough tailored to user
  progressionRule: string;
}

function roundToStep(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function convertDisplay(kg: number, unit: WeightUnit): number {
  if (unit === 'lbs') {
    return Math.round((kg * 2.20462) / 2.5) * 2.5;
  }
  return kg;
}

export function getComputedCoaching(
  exercise: Exercise,
  bodyWeightKg: number,
  level: ExperienceLevel,
  goal: TrainingGoal,
  unit: WeightUnit
): {
  guide: ExerciseCoachingGuide;
  weight: ComputedWeightRecommendation;
} {
  const guide = EXERCISE_GUIDES[exercise.id] ?? {
    equipmentSetup: 'Chỉnh ghế và dụng cụ vừa vặn với chiều cao cơ thể trước khi bắt đầu.',
    breathing: 'Hít vào khi hạ tạ có kiểm soát → thở ra mạnh khi phát lực.',
    tipsTricks: [
      'Ưu tiên kỹ thuật sạch và biên độ đầy đủ trước khi tăng mức tạ.',
      'Giữ nhịp hạ tạ chậm 2–3 giây để tăng kích thích cơ.',
    ],
    commonMistakes: [
      'Chọn tạ quá nặng làm vung người ăn gian lực.',
      'Bỏ qua 1 set khởi động làm nóng khớp.',
    ],
    weightProfile: {
      kind: 'machine_total',
      minKg: 15,
      stepKg: 5,
      bwRatio: {
        beginner: [0.3, 0.5],
        intermediate: [0.55, 0.8],
        advanced: [0.85, 1.15],
      },
    },
  };

  const wp = guide.weightProfile;
  const levelLabel = EXPERIENCE_LABELS[level].label;
  const repTarget =
    goal === 'bulk' ? '6–10 reps' : goal === 'cut' ? '10–15 reps' : '8–12 reps';
  const restTarget =
    goal === 'bulk' ? '90–120s' : goal === 'cut' ? '60–75s' : '75–90s';

  // Case 1: Bodyweight or Cardio structured presets
  if ((wp.kind === 'bodyweight' || wp.kind === 'cardio') && wp.levelPresets) {
    const preset = wp.levelPresets[level];
    return {
      guide,
      weight: {
        shortBadge: preset.short,
        warmupText: preset.warmup,
        workingWeightText: preset.detail,
        practicalScenario: `Ví dụ thực tế (${levelLabel}, ${bodyWeightKg}kg): Bắt đầu với ${preset.warmup}. Sau đó vào bài chính: ${preset.detail}.`,
        progressionRule:
          wp.kind === 'cardio'
            ? 'Mỗi 1–2 tuần tăng thêm 2–3 phút thời lượng hoặc +1% độ dốc / +0.3 km/h.'
            : 'Khi làm gọn mức rep tối đa với form chuẩn → chuyển sang biến thể khó hơn hoặc thêm 5–10% tạ phụ.',
      },
    };
  }

  // Case 2: Weighted exercises scaled dynamically to bodyWeightKg & level
  const ratio = wp.bwRatio?.[level] ?? [0.3, 0.5];
  const step = wp.stepKg ?? 2.5;
  const minKg = wp.minKg ?? 5;
  // Slightly lighter working load for Cut (higher reps) vs Bulk (heavier reps)
  const goalMultiplier = goal === 'cut' ? 0.9 : goal === 'bulk' ? 1.0 : 0.95;

  const rawMinKg = Math.max(minKg, roundToStep(bodyWeightKg * ratio[0] * goalMultiplier, step));
  const rawMaxKg = Math.max(
    rawMinKg + step,
    roundToStep(bodyWeightKg * ratio[1] * goalMultiplier, step)
  );
  const midKg = roundToStep((rawMinKg + rawMaxKg) / 2, step);

  const dispMin = convertDisplay(rawMinKg, unit);
  const dispMax = convertDisplay(rawMaxKg, unit);
  const dispMid = convertDisplay(midKg, unit);

  let shortBadge = `~${dispMin}–${dispMax} ${unit}`;
  let workingWeightText = `${dispMin} – ${dispMax} ${unit}`;
  let warmupText = '';
  let plateBreakdown: string | undefined;

  if (wp.kind === 'barbell') {
    const barKg = wp.barWeightKg ?? 20;
    const barDisp = convertDisplay(barKg, unit);
    const sideMin = Math.max(0, roundToStep((rawMinKg - barKg) / 2, 1.25));
    const sideMax = Math.max(0, roundToStep((rawMaxKg - barKg) / 2, 1.25));
    const sideMinDisp = unit === 'lbs' ? convertDisplay(sideMin, unit) : sideMin;
    const sideMaxDisp = unit === 'lbs' ? convertDisplay(sideMax, unit) : sideMax;

    plateBreakdown =
      sideMax > 0
        ? `Thanh đòn ${barDisp}${unit} + lắp mỗi bên ${sideMinDisp}–${sideMaxDisp}${unit}`
        : `Tập với thanh đòn không (${barDisp}${unit}) cho vững kỹ thuật trước`;

    const warmupKg = Math.max(barKg, roundToStep(rawMinKg * 0.55, 2.5));
    const warmupDisp = convertDisplay(warmupKg, unit);
    warmupText =
      warmupKg <= barKg
        ? `1–2 set × 12 reps với thanh đòn không (${barDisp}${unit})`
        : `1 set × 12 reps thanh đòn không (${barDisp}${unit}) + 1 set × 6 reps mức ${warmupDisp}${unit}`;
  } else if (wp.kind === 'dumbbell_each') {
    shortBadge = `~${dispMin}–${dispMax}${unit}/tay`;
    workingWeightText = `${dispMin} – ${dispMax} ${unit} / mỗi tay`;
    const warmupKg = Math.max(2, roundToStep(rawMinKg * 0.6, 2));
    warmupText = `1 set × 12 reps mức nhẹ ${convertDisplay(warmupKg, unit)}${unit}/tay để làm nóng khớp`;
    plateBreakdown = `Tổng 2 tay: ${dispMin * 2} – ${dispMax * 2} ${unit}`;
  } else if (wp.kind === 'kettlebell') {
    shortBadge = `~${dispMin}–${dispMax}${unit}`;
    workingWeightText = `1 quả ${dispMin} – ${dispMax} ${unit}`;
    const warmupKg = Math.max(4, roundToStep(rawMinKg * 0.6, 2));
    warmupText = `1 set × 10 reps với quả nhẹ ${convertDisplay(warmupKg, unit)}${unit}`;
  } else {
    // cable_stack or machine_total
    const warmupKg = Math.max(5, roundToStep(rawMinKg * 0.55, 2.5));
    warmupText = `1 set × 12–15 reps mức nhẹ ${convertDisplay(warmupKg, unit)}${unit}`;
    if (wp.kind === 'cable_stack') {
      const approxPlatesMin = Math.max(1, Math.round(rawMinKg / 5));
      const approxPlatesMax = Math.max(approxPlatesMin, Math.round(rawMaxKg / 5));
      plateBreakdown = `Tương đương khoảng nấc tạ số ${approxPlatesMin}–${approxPlatesMax} trên máy cáp (mỗi lát ~5kg)`;
    }
  }

  const practicalScenario = `Ví dụ cho nam ${bodyWeightKg}kg (${levelLabel}): Khởi động ${warmupText.toLowerCase()}. Sau đó vào 3–4 set chính mức ${workingWeightText} × ${repTarget}, nghỉ ${restTarget} giữa hiệp.${
    plateBreakdown ? ` (${plateBreakdown}).` : ''
  }`;

  const progressionStep =
    wp.kind === 'dumbbell_each' ? `2${unit}/tay` : `2.5–5${unit}`;

  return {
    guide,
    weight: {
      shortBadge,
      warmupText,
      workingWeightText,
      plateBreakdown,
      suggestedNumericWeight: dispMid,
      practicalScenario,
      progressionRule: `Khi thực hiện gọn ngưỡng trên (${repTarget}) sạch form ở tất cả các set → buổi sau tăng thêm ${progressionStep}.`,
    },
  };
}
