/**
 * Bilingual translations (English and Vietnamese) for Pawsport.
 * Covers UI labels, species names, rule introductions, tutorials, hint explanations,
 * World Map progression, Passport stamps & breed collection, Daily puzzle & sharing,
 * Settings reset confirmation, and Local Analytics.
 */

import React, { createContext, useContext, useState } from 'react';
import { Species } from '../engine/types.ts';

export type Language = 'en' | 'vi';

export const TRANSLATIONS = {
  en: {
    // App & Header
    gameTitle: 'Pawsport',
    sanctuarySubtitle: 'Pastel Logic Sanctuary',
    level: 'Level',
    of: 'of',
    difficulty: {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
    },
    // Toolbar & Controls
    rules: 'Rules',
    hint: 'Hint',
    undo: 'Undo',
    restart: 'Restart',
    menuBtn: 'Menu',
    freeHints: 'Daily hints left',
    whyHelperHint: 'Press & hold (600ms) on any cell to see blocked spots',
    backToMap: 'World Map',
    // Rule Introductions
    intro: {
      skip: 'Skip',
      gotIt: 'Got it!',
      level1Title: 'Meet the Cats',
      level1Summary: 'One pet per row, column and color.',
      level1Detail: 'Cats need personal space: nobody can touch a cat, not even diagonally.',
      level11Title: 'Dogs Enter the Game!',
      level11Summary: 'Dogs love bones!',
      level11Detail: 'A dog must sit right next to a bone (up, down, left or right).',
      level19Title: 'Rabbits Join the Journey!',
      level19Summary: 'Rabbits hop far!',
      level19Detail: 'Nobody can sit one L-shaped hop away from a rabbit.',
      allRules: 'All Rules',
      catTab: 'Cat Rules',
      dogTab: 'Dog Rules',
      rabbitTab: 'Rabbit Rules',
    },
    // Species
    species: {
      cat: 'cat',
      dog: 'dog',
      rabbit: 'rabbit',
    },
    speciesPlural: {
      cat: 'cats',
      dog: 'dogs',
      rabbit: 'rabbits',
    },
    // Hint explanations
    hints: {
      dogOnlyOneBoneSpot: 'This dog has only one cell next to a bone.',
      dogNoBoneOrtho: 'Dogs love bones: this cell has no adjacent bone and cannot hold a dog.',
      rabbitBlocksRow: 'Rabbits hop far: a rabbit here would block the only spot left in row {row}.',
      rabbitBlocksCol: 'Rabbits hop far: a rabbit here would block the only spot left in column {col}.',
      catPersonalSpace: 'Cats need personal space: no pet can sit in the 8 cells around a cat.',
      rowSingleSpot: 'Row {row} has only one spot left for a {species}.',
      colSingleSpot: 'Column {col} has only one spot left for a {species}.',
      regionSingleSpot: 'Region {region} has only one open spot left for a {species}.',
      directSolution: 'A {species} belongs here based on the solution rules!',
      checkPlacements: 'Check your current placements for conflicts.',
      blockedByWhy: 'Preview: a pet placed here would block these highlighted cells.',
    },
    // Modals
    win: {
      congrats: 'Lovely Job!',
      completed: 'Level Complete',
      time: 'Time',
      mistakes: 'Mistakes',
      nextLevel: 'Next Level',
      replay: 'Play Again',
      worldMap: 'World Map',
      doubleStars: 'Double Stars (2x ★)',
      starsDoubled: 'Stars Doubled! 🎉',
    },
    requestExtraHint: '+1 Hint (Ad)',
    extraHintGranted: '+1 Hint Added! 💡',
    gameOver: {
      outOfHearts: 'Out of Hearts',
      subtext: 'Even sleepy pets need another nap before trying again!',
      retry: 'Try Again',
    },
    menu: {
      levelsTab: 'Levels',
      settingsTab: 'Settings',
      rulesTab: 'Rules',
      selectToPlay: 'Select to play',
      woodenAudio: 'Sound Effects',
      woodenAudioDesc: 'Gentle woodblock taps and cheerful chimes.',
      autoMarkX: 'Auto-mark X on pet placement',
      autoMarkXDesc: 'Auto-mark Xs for row, col, region, and species rules upon placement.',
      haptics: 'Haptic Feedback',
      hapticsDesc: 'Gentle tactile vibration on placements and mistakes.',
      language: 'Language',
      devWorkbench: 'Developer Workbench',
      devDesc: 'Inspect level solver, generator & 50 unit checks (/#/dev)',
      themeSelector: 'Country Theme',
      themeSubtitle: 'Explore pet breeds, snacks, and scenery around the world',
      passportBtn: 'Passport Book',
      dailyBtn: 'Daily Puzzle',
      resetBtn: 'Reset All Progress',
    },
    // World Map
    map: {
      title: 'Pawsport Journey',
      subtitle: 'Travel the globe solving peaceful logic sanctuaries',
      playButton: 'Continue Journey',
      playLevel: 'Play Level {lvl}',
      startPrompt: 'Starting Country (choose before Level 1):',
      changeCountry: 'Change Origin',
      stop: 'Stop {num}',
      levelsRange: 'Levels {start}–{end}',
      starsEarned: '{stars}/75 Stars',
      completedBadge: 'Completed',
      goldBadge: 'Gold Stamp ★',
      inProgressBadge: 'Current Stop',
      lockedBadge: 'Locked',
      dailySpotlight: "Today's Daily Challenge",
      dailyStreak: '{streak} day streak',
      playDailyBtn: 'Play Daily',
      dailySolvedBtn: 'Daily Solved (View)',
      openPassport: 'Passport',
      passportSubtitle: 'View stamps & breeds',
    },
    // Passport Collection
    passport: {
      title: 'Pawsport Book',
      subtitle: 'Official Pet Travel Document & Native Breed Registry',
      page: 'Page {cur} of {total}',
      distinctionStamp: 'GOLD EMBASSY SEAL',
      distinctionSub: 'Distinction ★ 75/75 Stars Earned',
      officialStamp: 'IMMIGRATION STAMP',
      officialSub: 'Approved & Completed',
      inProgressStamp: 'VISA IN PROGRESS',
      inProgressSub: '{done}/25 levels completed',
      lockedStamp: 'TRANSIT RESTRICTED',
      lockedSub: 'Complete previous country stops first',
      nativeBreeds: 'Registered Native Breeds',
      lockedBreed: 'Locked Native Breed',
      unlockHint: 'Finish all 25 levels in this country to reveal portrait',
      starsProgress: 'Stars Earned',
      levelsProgress: 'Levels Cleared',
      goldRequirement: 'Earn 3 stars on every level for a Gold Stamp',
    },
    // Daily Puzzle
    daily: {
      title: 'Daily Puzzle',
      todayTitle: 'Daily Sanctuary',
      puzzleDate: 'Daily {date}',
      streakCount: '{count} Day Streak',
      streakFire: 'Streak: {count} 🔥',
      streakSub: 'Puzzles solved consecutively',
      completedTitle: 'Daily Puzzle Solved!',
      timeTaken: 'Time',
      mistakesMade: 'Mistakes',
      heartsRemaining: 'Hearts Left',
      shareButton: 'Share Result',
      shareTextCopied: 'Copied spoiler-free result to clipboard! 📋',
      shareFailed: 'Unable to copy to clipboard',
      backToHome: 'Back to World Map',
      replayPuzzle: 'Play Again',
      alreadySolved: 'You already solved today’s puzzle! Feel free to replay or share.',
    },
    // Reset Confirmation
    reset: {
      confirmTitle: 'Reset All Progress?',
      confirmDesc: 'This will reset all 100 level stars, in-progress boards, passport stamps, daily streak, and analytics. This action cannot be undone.',
      confirmButton: 'Yes, Reset Everything',
      cancelButton: 'Cancel',
      successToast: 'All progress has been reset.',
    },
    // Analytics
    analytics: {
      title: 'Local Gameplay Analytics',
      subtitle: 'Track per-level difficulty, completion rates, hints used, and pinpoint hard spots',
      totalStarts: 'Total Starts',
      totalWins: 'Total Wins',
      overallWinRate: 'Win Rate',
      totalLosses: 'Total Losses',
      totalHints: 'Hints Used',
      hardSpotsFlagged: 'Hard Spots',
      levelCol: 'Level',
      countryCol: 'Country',
      sizeCol: 'Size',
      diffCol: 'Difficulty',
      startsCol: 'Starts',
      winsCol: 'Wins',
      lossesCol: 'Losses',
      hintsCol: 'Hints',
      avgTimeCol: 'Avg Time',
      winRateCol: 'Win %',
      statusCol: 'Status',
      hardBadge: '⚠️ Hard Spot',
      normalBadge: 'Balanced',
      seedBtn: 'Seed Sample Analytics Data',
      clearBtn: 'Clear Analytics',
      noData: 'No analytics recorded yet. Play levels or seed sample data above.',
    },
    themes: {
      selectTheme: 'Select Country Theme',
      uk: {
        name: 'United Kingdom',
        treat: 'Scone with Clotted Cream & Jam',
        cat: 'British Shorthair',
        dog: 'Corgi',
        rabbit: 'English Lop',
      },
      us: {
        name: 'United States',
        treat: 'Glazed Strawberry Donut',
        cat: 'American Shorthair',
        dog: 'Boston Terrier',
        rabbit: 'Mini Rex',
      },
      japan: {
        name: 'Japan',
        treat: 'Hanami Dango Skewer',
        cat: 'Japanese Bobtail',
        dog: 'Shiba Inu',
        rabbit: 'Japanese White',
      },
      vietnam: {
        name: 'Vietnam',
        treat: 'Steamed Bánh Bao',
        cat: 'Vietnamese Tabby',
        dog: 'Phu Quoc Ridgeback',
        rabbit: 'Vietnamese White Rabbit',
      },
      france: {
        name: 'France',
        treat: 'Butter Croissant',
        cat: 'Chartreux',
        dog: 'French Bulldog',
        rabbit: 'French Lop',
      },
      germany: {
        name: 'Germany',
        treat: 'Bavarian Pretzel',
        cat: 'German Rex',
        dog: 'Dachshund',
        rabbit: 'Rhinelander',
      },
      'south-korea': {
        name: 'South Korea',
        treat: 'Bungeo-ppang',
        cat: 'Korean Shorthair',
        dog: 'Korean Jindo',
        rabbit: 'Lionhead',
      },
      thailand: {
        name: 'Thailand',
        treat: 'Mango Sticky Rice',
        cat: 'Siamese',
        dog: 'Thai Ridgeback',
        rabbit: 'Holland Lop',
      },
    },
  },
  vi: {
    // App & Header
    gameTitle: 'Pawsport',
    sanctuarySubtitle: 'Thánh địa Logic Màu Pastel',
    level: 'Màn',
    of: 'trên',
    difficulty: {
      easy: 'Dễ',
      medium: 'Vừa',
      hard: 'Khó',
    },
    // Toolbar & Controls
    rules: 'Luật chơi',
    hint: 'Gợi ý',
    undo: 'Hoàn tác',
    restart: 'Chơi lại',
    menuBtn: 'Trình đơn',
    freeHints: 'Gợi ý miễn phí hôm nay',
    whyHelperHint: 'Nhấn giữ (600ms) vào ô bất kỳ để xem các ô bị chặn',
    backToMap: 'Bản đồ',
    // Rule Introductions
    intro: {
      skip: 'Bỏ qua',
      gotIt: 'Đã hiểu!',
      level1Title: 'Làm quen với Mèo Cưng',
      level1Summary: 'Mỗi hàng, mỗi cột và mỗi vùng màu chỉ có đúng một thú cưng.',
      level1Detail: 'Mèo cần không gian riêng: không thú cưng nào được chạm vào mèo, kể cả đường chéo.',
      level11Title: 'Những Chú Chó Xuất Hiện!',
      level11Summary: 'Chó rất thích xương!',
      level11Detail: 'Một chú chó phải ngồi ngay cạnh ít nhất một khúc xương (trên, dưới, trái hoặc phải).',
      level19Title: 'Thỏ Con Tham Gia Hành Trình!',
      level19Summary: 'Thỏ nhảy rất xa!',
      level19Detail: 'Không ai được ngồi cách thỏ một bước nhảy hình chữ L (nước đi mã cờ vua).',
      allRules: 'Tất cả luật chơi',
      catTab: 'Luật Mèo',
      dogTab: 'Luật Chó',
      rabbitTab: 'Luật Thỏ',
    },
    // Species
    species: {
      cat: 'mèo',
      dog: 'chó',
      rabbit: 'thỏ',
    },
    speciesPlural: {
      cat: 'những chú mèo',
      dog: 'những chú chó',
      rabbit: 'những chú thỏ',
    },
    // Hint explanations
    hints: {
      dogOnlyOneBoneSpot: 'Chú chó này chỉ còn đúng một ô cạnh một khúc xương.',
      dogNoBoneOrtho: 'Chó thích xương: ô này không cạnh khúc xương nào nên không thể đặt chó.',
      rabbitBlocksRow: 'Thỏ nhảy xa: đặt thỏ ở đây sẽ chặn mất vị trí duy nhất còn lại ở hàng {row}.',
      rabbitBlocksCol: 'Thỏ nhảy xa: đặt thỏ ở đây sẽ chặn mất vị trí duy nhất còn lại ở cột {col}.',
      catPersonalSpace: 'Mèo cần không gian riêng: không thú cưng nào được ở trong 8 ô xung quanh mèo.',
      rowSingleSpot: 'Hàng {row} chỉ còn một vị trí duy nhất cho một chú {species}.',
      colSingleSpot: 'Cột {col} chỉ còn một vị trí duy nhất cho một chú {species}.',
      regionSingleSpot: 'Vùng {region} chỉ còn một vị trí duy nhất cho một chú {species}.',
      directSolution: 'Một chú {species} thuộc về ô này theo suy luận chuẩn!',
      checkPlacements: 'Hãy kiểm tra lại các vị trí hiện tại xem có bị trùng luật không.',
      blockedByWhy: 'Xem trước: đặt thú cưng ở đây sẽ chặn các ô đang sáng.',
    },
    // Modals
    win: {
      congrats: 'Tuyệt vời lắm!',
      completed: 'Hoàn Thành Màn Chơi',
      time: 'Thời gian',
      mistakes: 'Lỗi',
      nextLevel: 'Màn tiếp theo',
      replay: 'Chơi lại',
      worldMap: 'Bản đồ',
      doubleStars: 'Nhân đôi sao (2x ★)',
      starsDoubled: 'Đã nhân đôi sao! 🎉',
    },
    requestExtraHint: '+1 Gợi ý (QC)',
    extraHintGranted: 'Đã nhận thêm +1 gợi ý! 💡',
    gameOver: {
      outOfHearts: 'Hết Tim Mất Rồi',
      subtext: 'Bé cưng cần chợp mắt một lát trước khi thử lại nhé!',
      retry: 'Thử lại ngay',
    },
    menu: {
      levelsTab: 'Màn chơi',
      settingsTab: 'Cài đặt',
      rulesTab: 'Luật chơi',
      selectToPlay: 'Chọn màn để chơi',
      woodenAudio: 'Hiệu ứng âm thanh',
      woodenAudioDesc: 'Tiếng gõ gỗ nhẹ nhàng cùng chuông ngân êm dịu.',
      autoMarkX: 'Tự động đánh dấu X khi đặt thú cưng',
      autoMarkXDesc: 'Tự động điền X cho hàng, cột, vùng và quy tắc từng loài khi đặt thú cưng.',
      haptics: 'Rung phản hồi',
      hapticsDesc: 'Rung nhẹ khi đặt thú cưng hoặc khi phạm luật.',
      language: 'Ngôn ngữ',
      devWorkbench: 'Bàn thí nghiệm phát triển',
      devDesc: 'Kiểm tra bộ giải, trình sinh & 50 bài test (/#/dev)',
      themeSelector: 'Chủ đề Quốc gia',
      themeSubtitle: 'Khám phá các giống thú cưng, món ngon & phong cảnh khắp thế giới',
      passportBtn: 'Sổ Hộ Chiếu',
      dailyBtn: 'Câu Đố Hàng Ngày',
      resetBtn: 'Đặt lại toàn bộ tiến trình',
    },
    // World Map
    map: {
      title: 'Hành Trình Pawsport',
      subtitle: 'Du hành thế giới giải các thánh địa câu đố êm đềm',
      playButton: 'Tiếp tục hành trình',
      playLevel: 'Chơi Màn {lvl}',
      startPrompt: 'Quốc gia khởi đầu (chọn trước Màn 1):',
      changeCountry: 'Đổi điểm xuất phát',
      stop: 'Trạm {num}',
      levelsRange: 'Màn {start}–{end}',
      starsEarned: '{stars}/75 Sao',
      completedBadge: 'Hoàn thành',
      goldBadge: 'Dấu Vàng ★',
      inProgressBadge: 'Trạm hiện tại',
      lockedBadge: 'Chưa mở',
      dailySpotlight: 'Thử Thách Hàng Ngày',
      dailyStreak: 'Chuỗi {streak} ngày',
      playDailyBtn: 'Chơi Ngay',
      dailySolvedBtn: 'Đã Giải Xong (Xem)',
      openPassport: 'Hộ Chiếu',
      passportSubtitle: 'Xem dấu mộc & thú cưng',
    },
    // Passport Collection
    passport: {
      title: 'Sổ Hộ Chiếu Pawsport',
      subtitle: 'Giấy Thông Hành Thú Cưng & Sổ Bộ Giống Bản Địa',
      page: 'Trang {cur} / {total}',
      distinctionStamp: 'DẤU VÀNG ĐẠI SỨ QUÁN',
      distinctionSub: 'Xuất sắc ★ Đạt trọn vẹn 75/75 Sao',
      officialStamp: 'DẤU MỘC NHẬP CẢNH',
      officialSub: 'Đã chứng nhận & Hoàn thành',
      inProgressStamp: 'THỊ THỰC ĐANG DU HÀNH',
      inProgressSub: '{done}/25 màn hoàn thành',
      lockedStamp: 'CHƯA ĐƯỢC QUÁ CẢNH',
      lockedSub: 'Cần hoàn thành các quốc gia trước',
      nativeBreeds: 'Các Giống Thú Cưng Bản Địa',
      lockedBreed: 'Giống thú chưa mở khoá',
      unlockHint: 'Hoàn thành đủ 25 màn tại quốc gia này để lộ diện chân dung',
      starsProgress: 'Số sao đạt được',
      levelsProgress: 'Số màn đã qua',
      goldRequirement: 'Đạt 3 sao trên tất cả các màn để nhận Dấu Vàng',
    },
    // Daily Puzzle
    daily: {
      title: 'Câu Đố Hàng Ngày',
      todayTitle: 'Thánh Địa Hôm Nay',
      puzzleDate: 'Ngày {date}',
      streakCount: 'Chuỗi {count} Ngày',
      streakFire: 'Chuỗi: {count} 🔥',
      streakSub: 'Số ngày giải đố liên tục',
      completedTitle: 'Đã Hoàn Thành Câu Đố!',
      timeTaken: 'Thời gian',
      mistakesMade: 'Lỗi',
      heartsRemaining: 'Số tim còn lại',
      shareButton: 'Chia sẻ kết quả',
      shareTextCopied: 'Đã sao chép kết quả không spoil vào bảng nhớ tạm! 📋',
      shareFailed: 'Không thể sao chép vào bảng nhớ tạm',
      backToHome: 'Về Bản Đồ',
      replayPuzzle: 'Chơi lại',
      alreadySolved: 'Bạn đã hoàn thành câu đố hôm nay! Có thể chơi lại hoặc chia sẻ.',
    },
    // Reset Confirmation
    reset: {
      confirmTitle: 'Đặt lại toàn bộ tiến trình?',
      confirmDesc: 'Thao tác này sẽ xoá sạch 100 màn chơi, dấu mộc hộ chiếu, chuỗi ngày hàng ngày và số liệu thống kê. Thao tác không thể hoàn tác.',
      confirmButton: 'Đồng ý xoá tất cả',
      cancelButton: 'Huỷ bỏ',
      successToast: 'Đã đặt lại toàn bộ tiến trình thành công.',
    },
    // Analytics
    analytics: {
      title: 'Số Liệu Thống Kê Cục Bộ',
      subtitle: 'Theo dõi độ khó từng màn, tỷ lệ thắng, số gợi ý và phát hiện điểm nghẽn',
      totalStarts: 'Lượt bắt đầu',
      totalWins: 'Lượt thắng',
      overallWinRate: 'Tỷ lệ thắng',
      totalLosses: 'Lượt thua',
      totalHints: 'Gợi ý đã dùng',
      hardSpotsFlagged: 'Màn quá khó',
      levelCol: 'Màn',
      countryCol: 'Quốc gia',
      sizeCol: 'Cỡ lưới',
      diffCol: 'Độ khó',
      startsCol: 'Bắt đầu',
      winsCol: 'Thắng',
      lossesCol: 'Thua',
      hintsCol: 'Gợi ý',
      avgTimeCol: 'T/gian TB',
      winRateCol: 'Thắng %',
      statusCol: 'Trạng thái',
      hardBadge: '⚠️ Điểm nghẽn',
      normalBadge: 'Cân bằng',
      seedBtn: 'Tạo dữ liệu mẫu',
      clearBtn: 'Xoá thống kê',
      noData: 'Chưa có dữ liệu thống kê. Hãy chơi hoặc tạo dữ liệu mẫu ở trên.',
    },
    themes: {
      selectTheme: 'Chọn Chủ đề Quốc gia',
      uk: {
        name: 'Vương quốc Anh',
        treat: 'Bánh Scone kem bơ mứt dâu',
        cat: 'Mèo Anh lông ngắn',
        dog: 'Chó Corgi',
        rabbit: 'Thỏ tai cụp Anh',
      },
      us: {
        name: 'Hoa Kỳ',
        treat: 'Bánh Donut dâu rắc kẹo cốm',
        cat: 'Mèo Mỹ lông ngắn',
        dog: 'Chó sục Boston',
        rabbit: 'Thỏ Mini Rex',
      },
      japan: {
        name: 'Nhật Bản',
        treat: 'Bánh Dango ba màu',
        cat: 'Mèo cộc đuôi Nhật',
        dog: 'Chó Shiba',
        rabbit: 'Thỏ trắng Nhật',
      },
      vietnam: {
        name: 'Việt Nam',
        treat: 'Bánh bao nhân thịt trứng cút',
        cat: 'Mèo mướp',
        dog: 'Chó Phú Quốc',
        rabbit: 'Thỏ ta trắng',
      },
      france: {
        name: 'Pháp',
        treat: 'Bánh sừng bò bơ Pháp',
        cat: 'Mèo Chartreux',
        dog: 'Chó Bull Pháp',
        rabbit: 'Thỏ tai cụp Pháp',
      },
      germany: {
        name: 'Đức',
        treat: 'Bánh mì vòng Pretzel Đức',
        cat: 'Mèo lông xoăn Đức',
        dog: 'Chó lạp xưởng Dachshund',
        rabbit: 'Thỏ đốm Rhinelander',
      },
      'south-korea': {
        name: 'Hàn Quốc',
        treat: 'Bánh cá đậu đỏ Bungeo-ppang',
        cat: 'Mèo lông ngắn Hàn Quốc',
        dog: 'Chó Jindo Hàn Quốc',
        rabbit: 'Thỏ sư tử Lionhead',
      },
      thailand: {
        name: 'Thái Lan',
        treat: 'Xôi xoài nước cốt dừa',
        cat: 'Mèo Xiêm',
        dog: 'Chó xoáy Thái',
        rabbit: 'Thỏ tai cụp Hà Lan',
      },
    },
  },
};

const LANG_STORAGE_KEY = 'pawsport_language';

interface LanguageContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  t: typeof TRANSLATIONS['en'];
  getSpeciesName: (s: Species) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: TRANSLATIONS.en,
  getSpeciesName: (s: Species) => s,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'vi' || stored === 'en') return stored;
      // Detect browser language
      if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('vi')) {
        return 'vi';
      }
    } catch {}
    return 'en';
  });

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {}
  };

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const getSpeciesName = (s: Species): string => {
    return t.species[s] || s;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, getSpeciesName }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
