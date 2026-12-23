// @ts-check
/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Trắc nghiệm Giáo dục học',
  tagline: 'Hệ thống ôn tập và luyện đề thi trắc nghiệm học phần EDUC2802 — HCMUE',
  favicon: 'img/favicon.svg',

  url: 'https://thanhphonghcmue.github.io',
  baseUrl: '/gdh-quiz-educ2802/',

  organizationName: 'thanhphonghcmue',
  projectName: 'gdh-quiz-educ2802',
  trailingSlash: false,

  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'vi',
    locales: ['vi'],
  },

  stylesheets: [
    {
      href: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=JetBrains+Mono:wght@500;600;700&display=swap',
      type: 'text/css',
    },
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: false,
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: 'light',
        disableSwitch: true,
        respectPrefersColorScheme: false,
      },
      navbar: {
        title: 'Giáo dục học · EDUC2802',
        logo: {
          alt: 'GDH EDUC2802',
          src: 'img/logo.svg',
          width: 32,
          height: 32,
        },
        hideOnScroll: false,
        items: [
          {
            to: '/',
            label: 'Trang chủ',
            position: 'left',
            activeBaseRegex: '^/(gdh-quiz-educ2802/?)?$',
          },
          {
            to: '/on-tap',
            label: 'Ôn theo chương',
            position: 'left',
          },
          {
            to: '/de-theo-chuong',
            label: 'Đề theo chương',
            position: 'left',
          },
          {
            to: '/de-thi-that',
            label: 'Đề thi thật',
            position: 'left',
          },
          {
            to: '/flashcard',
            label: 'Flashcard',
            position: 'left',
          },
          {
            to: '/tai-lieu',
            label: 'Tài liệu nguồn',
            position: 'left',
          },
          {
            href: 'https://github.com/thanhphonghcmue/gdh-quiz-educ2802',
            label: 'GitHub',
            position: 'right',
            className: 'navbar-github-link',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Phân hệ luyện tập',
            items: [
              { label: 'Ôn theo từng chương', to: '/on-tap' },
              { label: 'Đề thi theo từng chương', to: '/de-theo-chuong' },
              { label: 'Đề thi thật (Form chuẩn)', to: '/de-thi-that' },
              { label: 'Flashcard con số & từ khóa', to: '/flashcard' },
              { label: 'Tài liệu nguồn (Google Drive)', to: '/tai-lieu' },
            ],
          },
          {
            title: 'Cấu trúc học phần EDUC2802',
            items: [
              { label: 'Chương 1: Nhập môn nghề giáo', to: '/on-tap?ch=1' },
              { label: 'Chương 2: Những vấn đề chung của Giáo dục học', to: '/on-tap?ch=2' },
              { label: 'Chương 3: Hoạt động GD ở nhà trường phổ thông', to: '/on-tap?ch=3' },
            ],
          },
          {
            title: 'Tiếp theo & Nguồn dữ liệu',
            items: [
              { label: 'Chương 4: Công tác chủ nhiệm lớp', to: '/on-tap?ch=4' },
              { label: 'Chương 5: Tổ chức Hoạt động trải nghiệm', to: '/on-tap?ch=5' },
              {
                label: 'Kho mã nguồn GitHub',
                href: 'https://github.com/thanhphonghcmue/gdh-quiz-educ2802',
              },
            ],
          },
        ],
        copyright: `Trang web tĩnh ôn thi Giáo dục học (EDUC2802 — 4 tín chỉ). Chủ sở hữu: Lâm Thanh Phong · lamthanhphong.13.10.2006@gmail.com. Không thu thập hay lưu trữ dữ liệu người dùng. Xây dựng trên Docusaurus.`,
      },
    }),
};

module.exports = config;
