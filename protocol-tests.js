
// ==========================================
// PROTOCOL TESTS - v0.8.1c
// ==========================================

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');


const context = vm.createContext({

  console,
  URL

});


const files = [

  'protocol-schema.js',
  'protocol-validator.js',
  'protocol-catalog.js',
  'protocol-engine.js'

];


for (const file of files) {

  vm.runInContext(

    fs.readFileSync(
      path.join(__dirname, file),
      'utf8'
    ),

    context,

    { filename: file }

  );

}


let pass = 0;
let fail = 0;


function test(name, code) {

  try {

    const result = vm.runInContext(
      code,
      context
    );

    assert.equal(result, true);

    pass++;

    console.log('PASS:', name);

  } catch (error) {

    fail++;

    console.error(
      'FAIL:', name, error.message
    );

  }

}


// ==========================================
// KIỂM THỬ DANH MỤC
// ==========================================



test('Catalog preserves initial 22 diseases', `
  (() => {
    const required = [
      'kawasaki',
      'hcth',
      'pediatric-sepsis',
      'infective-endocarditis',
      'hlh',
      'misc',
      'pediatric-tb',
      'hfmd',
      'pards',
      'anaphylaxis',
      'dka',
      'aki',
      'palf',
      'hhs',
      'neonatal-sepsis',
      'neonatal-hie',
      'nec',
      'congenital-cmv',
      'acute-rheumatic-fever',
      'acute-pancreatitis',
      'asthma',
      'autoimmune-encephalitis'
    ];

    const missing = required.filter(id =>
      !PROTOCOL_CATALOG.some(
        article => article.diagnosisId === id
      )
    );

    if (missing.length) {
      throw new Error(
        'Missing diagnosisId: ' + missing.join(', ')
      );
    }

    return true;
  })()
`);



test('Catalog has unique article IDs', `

  new Set(
    PROTOCOL_CATALOG.map(x => x.id)
  ).size === PROTOCOL_CATALOG.length

`);


test('Catalog passes structural validation', `

  ptValidateLibrary(
    PROTOCOL_CATALOG
  ).valid === true

`);


test('Kawasaki preserves original ID', `

  ptFindArticle('phacdo-kawasaki')
    ?.diagnosisId === 'kawasaki'

`);


test('Nephrotic syndrome preserves original ID', `

  ptFindArticle('phacdo-hcth')
    ?.diagnosisId === 'hcth'

`);


test('Find article by diagnosis ID', `

  ptFindByDiagnosis('asthma')[0]
    ?.id === 'phacdo-asthma'

`);


test('Unknown article returns null', `

  ptFindArticle('not-found') === null

`);


test('Unknown diagnosis returns empty array', `

  ptFindByDiagnosis('not-found').length === 0

`);


test('Planned articles are not readable', `

  (() => {

    const article = ptArticle({

      id: 'phacdo-test-planned',

      title: 'Bài thử nghiệm',

      categories: ['general'],

      chapters: [
        ptChapter('overview', [
          ptText('Nội dung thử nghiệm')
        ])
      ],

      quality: {
        development: 'planned'
      }

    });

    return !ptHasContent(article);

  })()

`);


test('Planned article link is hidden', `

  (() => {

    const article = ptArticle({

      id: 'phacdo-test-planned-link',

      diagnosisId: 'test-disease',

      title: 'Bài thử nghiệm',

      categories: ['general'],

      chapters: [],

      references: []

    });

    return ptFindReadableByDiagnosis(

      'test-disease',

      [article]

    ).length === 0;

  })()

`);

test('Reverse diagnosis lookup', `

  ptFindDiagnosis(

    ptFindArticle('phacdo-asthma'),

    [{ id: 'asthma' }]

  )?.id === 'asthma'

`);


test('Missing diagnosis is handled safely', `

  ptFindDiagnosis(

    ptFindArticle('phacdo-asthma'),

    []

  ) === null

`);


// ==========================================
// KIỂM THỬ KHẢ NĂNG MỞ RỘNG
// ==========================================

test('Independent article without diagnosis', `

  (() => {

    const article = ptArticle({

      id: 'phacdo-new-test',

      title: 'Bài thử nghiệm',

      diagnosisId: null,

      categories: ['general'],

      chapters: [],
      references: []

    });

    return (

      ptValidateArticle(article).valid &&

      ptFindDiagnosis(article, []) === null

    );

  })()

`);


test('Multiple articles for one diagnosis', `

  (() => {

    const extra = ptArticle({

      id: 'phacdo-asthma-extra',

      diagnosisId: 'asthma',

      title: 'Bài thử nghiệm mở rộng',

      categories: ['respiratory'],

      chapters: [],
      references: []

    });

    const library = [

      ...PROTOCOL_CATALOG,
      extra

    ];

    return (

      ptValidateLibrary(library).valid &&

      ptFindByDiagnosis(
        'asthma',
        library
      ).length === 2

    );

  })()

`);


test('Duplicate article ID is rejected', `

  ptValidateLibrary([

    ...PROTOCOL_CATALOG,

    PROTOCOL_CATALOG[0]

  ]).valid === false

`);


test('Library expands to 500 articles', `

  (() => {

    const library = Array.from(

      { length: 500 },

      (_, index) => ptArticle({

        id: 'phacdo-test-' + index,

        title: 'Bài thử nghiệm ' + index,

        categories: ['general'],

        chapters: [],
        references: []

      })

    );

    const result = ptValidateLibrary(library);

    return (

      result.valid &&

      result.total === 500 &&

      result.validArticles === 500

    );

  })()

`);


test('Invalid diagnosis link is detected', `

  ptValidateArticle(

    PROTOCOL_CATALOG[0],

    { diagnosisIds: ['asthma'] }

  ).valid === false

`);


test('Invalid category is detected', `

  ptValidateArticle(

    PROTOCOL_CATALOG[0],

    { categoryIds: ['general'] }

  ).valid === false

`);

// ==========================================
// v0.8.2a - KIỂM THỬ GIAO DIỆN ĐỌC
// ==========================================

test('Protocol chapter uses details', `

  (() => {

    const chapter = ptChapter(
      'overview',
      [ptText('Nội dung thử nghiệm')]
    );

    const html = ptRenderChapter(chapter, 0);

    return (

      html.includes('<details') &&

      html.includes('<summary') &&

      html.includes('pt-chapter-overview')

    );

  })()

`);


test('Protocol first chapter opens by default', `

  (() => {

    const chapter = ptChapter(
      'overview',
      [ptText('Nội dung thử nghiệm')]
    );

    const first = ptRenderChapter(chapter, 0);

    const second = ptRenderChapter(chapter, 1);

    return (

      /<details[^>]*\\sopen\\s*>/.test(first) &&

      !/<details[^>]*\\sopen\\s*>/.test(second)

    );

  })()

`);


test('Protocol hierarchical numbering', `

  (() => {

    const chapter = ptChapter(

      'treatment',

      [

        ptGroup('Nhóm thứ nhất', [

          ptHeading('Tiêu đề cấp ba'),

          ptText('Nội dung thử nghiệm')

        ]),

        ptGroup('Nhóm thứ hai', [

          ptText('Nội dung thử nghiệm')

        ])

      ]

    );

    const html = ptRenderChapter(chapter, 6);

    return (

      html.includes('7.1.') &&

      html.includes('7.1.1.') &&

      html.includes('7.2.')

    );

  })()

`);


test('Protocol chapter escapes unsafe HTML', `

  (() => {

    const chapter = ptChapter(

      'overview',

      [ptText('<script>alert(1)</script>')]

    );

    const html = ptRenderChapter(chapter, 0);

    return (

      html.includes('&lt;script&gt;') &&

      !html.includes('<script>')

    );

  })()

`);


test('Protocol expand and collapse controls', `

  (() => {

    const chapters = [
      { open: false },
      { open: false }
    ];

    const buttons = [
      {
        dataset: { ptAction: 'expand' },
        addEventListener(type, fn) {
          this.click = fn;
        }
      },
      {
        dataset: { ptAction: 'collapse' },
        addEventListener(type, fn) {
          this.click = fn;
        }
      }
    ];

    const container = {

      querySelectorAll(selector) {

        return selector === '[data-pt-action]'
          ? buttons
          : chapters;

      }

    };

    ptBindReadingControls(container);

    buttons[0].click();

    const expanded =
      chapters.every(chapter => chapter.open);

    buttons[1].click();

    const collapsed =
      chapters.every(chapter => !chapter.open);

    return expanded && collapsed;

  })()

`);


// ==========================================
// v0.8.2b - KIỂM THỬ MỤC LỤC
// ==========================================

test('Protocol TOC generates chapter links', `

  (() => {

    const chapters = [

      ptChapter('overview', [
        ptText('Nội dung A')
      ]),

      ptChapter('treatment', [
        ptText('Nội dung B')
      ])

    ];

    const html = ptRenderTOC(chapters);

    return (

      html.includes(
        'data-pt-target="pt-chapter-overview"'
      ) &&

      html.includes(
        'data-pt-target="pt-chapter-treatment"'
      )

    );

  })()

`);


test('Protocol TOC supports custom chapters', `

  (() => {

    const chapter = ptChapter(

      'special-situation',

      [ptText('Nội dung thử nghiệm')],

      {
        title: 'Tình huống đặc biệt',
        order: 150
      }

    );

    const html = ptRenderTOC([chapter]);

    return (

      html.includes('Tình huống đặc biệt') &&

      html.includes(
        'pt-chapter-special-situation'
      )

    );

  })()

`);


test('Protocol TOC references link is conditional', `

  (() => {

    const withRefs = ptRenderTOC([], true);

    const withoutRefs = ptRenderTOC([], false);

    return (

      withRefs.includes(
        'data-pt-target="pt-references"'
      ) &&

      !withoutRefs.includes(
        'data-pt-target="pt-references"'
      )

    );

  })()

`);


test('Protocol TOC escapes unsafe titles', `

  (() => {

    const chapter = ptChapter(

      'test',

      [ptText('Test')],

      {
        title: '<script>alert(1)</script>'
      }

    );

    const html = ptRenderTOC([chapter]);

    return (

      html.includes('&lt;script&gt;') &&

      !html.includes('<script>')

    );

  })()

`);


test('Protocol navigation opens target chapter', `

  (() => {

    const target = {

      tagName: 'DETAILS',

      open: false,

      scrolled: false,

      scrollIntoView() {

        this.scrolled = true;

      }

    };

    const container = {

      querySelector(selector) {

        return selector === '#pt-chapter-overview'
          ? target
          : null;

      }

    };

    const result = ptNavigateTo(

      container,

      'pt-chapter-overview'

    );

    return (

      result === true &&

      target.open === true &&

      target.scrolled === true

    );

  })()

`);


test('Protocol navigation handles missing target', `

  ptNavigateTo(

    { querySelector: () => null },

    'pt-chapter-not-found'

  ) === false

`);


test('Protocol navigation rejects unsafe target', `

  ptNavigateTo(

    {

      querySelector() {

        throw new Error(
          'Unsafe selector was executed'
        );

      }

    },

    'invalid selector [test]'

  ) === false

`);


test('Protocol chapter has back to TOC button', `

  (() => {

    const chapter = ptChapter(

      'overview',

      [ptText('Test')]

    );

    const html = ptRenderChapter(chapter, 0);

    return html.includes(

      'data-pt-target="pt-toc"'

    );

  })()

`);


test('Protocol navigation button binding', `

  (() => {

    const target = {

      tagName: 'DETAILS',

      open: false,

      scrollIntoView() {}

    };

    const button = {

      dataset: {
        ptTarget: 'pt-chapter-overview'
      },

      addEventListener(type, fn) {

        this.click = fn;

      }

    };

    const container = {

      querySelectorAll() {

        return [button];

      },

      querySelector(selector) {

        return selector === '#pt-chapter-overview'
          ? target
          : null;

      }

    };

    ptBindNavigation(container);

    button.click();

    return target.open === true;

  })()

`);

// ==========================================
// v0.8.2c - KIỂM THỬ LIÊN KẾT HAI CHIỀU
// ==========================================


// Dữ liệu thử nghiệm độc lập

const crossLinkFixture = `

  ptArticle({

    id: 'phacdo-test-link',

    diagnosisId: 'test-disease',

    title: 'Bài kiến thức thử nghiệm',

    categories: ['general'],

    chapters: [

      ptChapter('overview', [

        ptText('Nội dung thử nghiệm')

      ])

    ],

    references: [],

    quality: {

      development: 'implemented'

    }

  })

`;


// 1. Tìm bài đã có nội dung

test('Cross-link finds readable articles', `

  ptGetRelatedArticles(

    'test-disease',

    [${crossLinkFixture}]

  ).length === 1

`);


// 2. Ẩn bài đang chờ biên soạn

test('Cross-link hides planned articles', `

  (() => {

    const article = ${crossLinkFixture};

    article.quality.development = 'planned';

    return ptGetRelatedArticles(

      'test-disease',

      [article]

    ).length === 0;

  })()

`);


// 3. Không hiện bài có cấu trúc lỗi

test('Cross-link rejects invalid article', `

  (() => {

    const article = ${crossLinkFixture};

    article.chapters[0].blocks = [

      { type: 'unknown-type' }

    ];

    return ptGetRelatedArticles(

      'test-disease',

      [article]

    ).length === 0;

  })()

`);


// 4. Hiển thị liên kết sang phác đồ

test('Cross-link renders related article', `

  (() => {

    const html = ptRenderRelatedArticles(

      'test-disease',

      [${crossLinkFixture}]

    );

    return (

      html.includes('data-pt-project="phacdo"') &&

      html.includes(

        'data-pt-item="phacdo-test-link"'

      )

    );

  })()

`);


// 5. Hiển thị liên kết ngược

test('Cross-link renders related diagnosis', `

  (() => {

    const article = ${crossLinkFixture};

    const html = ptRenderRelatedDiagnosis(

      article,

      [

        {

          id: 'test-disease',

          title: 'Chẩn đoán thử nghiệm'

        }

      ]

    );

    return (

      html.includes(

        'data-pt-project="chandoan"'

      ) &&

      html.includes(

        'data-pt-item="test-disease"'

      )

    );

  })()

`);


// 6. Bài độc lập không có chẩn đoán

test('Cross-link independent article', `

  (() => {

    const article = ${crossLinkFixture};

    article.diagnosisId = null;

    return ptRenderRelatedDiagnosis(

      article,

      []

    ) === '';

  })()

`);


// 7. Ẩn công cụ chẩn đoán đang khóa

test('Cross-link hides planned diagnosis', `

  ptRenderRelatedDiagnosis(

    ${crossLinkFixture},

    [

      {

        id: 'test-disease',

        title: 'Test',

        planned: true

      }

    ]

  ) === ''

`);


// 8. Chuyển đúng tab và mở đúng bài

test('Cross-link navigation order', `

  (() => {

    const calls = [];

    const result = ptOpenRelatedItem(

      'phacdo',

      'phacdo-test-link',

      {

        getItems() {

          return [${crossLinkFixture}];

        },

        switchProject(project) {

          calls.push('tab:' + project);

        },

        openItem(id) {

          calls.push('item:' + id);

        }

      }

    );

    return (

      result === true &&

      calls.join('|') ===

        'tab:phacdo|item:phacdo-test-link'

    );

  })()

`);


// 9. Không chuyển khi bài không tồn tại

test('Cross-link missing target safety', `

  ptOpenRelatedItem(

    'phacdo',

    'not-found',

    {

      getItems() { return []; },

      switchProject() {

        throw new Error('Unexpected navigation');

      },

      openItem() {

        throw new Error('Unexpected navigation');

      }

    }

  ) === false

`);


// 10. Không cho phép chuyển sang tab khác

test('Cross-link rejects unsupported project', `

  ptOpenRelatedItem(

    'tinhlieu',

    'bsa',

    {}

  ) === false

`);


// 11. Một bệnh có nhiều bài kiến thức

test('Cross-link multiple readable articles', `

  (() => {

    const first = ${crossLinkFixture};

    const second = ${crossLinkFixture};

    second.id = 'phacdo-test-second';

    return ptGetRelatedArticles(

      'test-disease',

      [first, second]

    ).length === 2;

  })()

`);


// 12. An toàn hiển thị HTML

test('Cross-link escapes unsafe titles', `

  (() => {

    const article = ${crossLinkFixture};

    article.title = '<script>alert(1)</script>';

    const html = ptRenderRelatedArticles(

      'test-disease',

      [article]

    );

    return (

      html.includes('&lt;script&gt;') &&

      !html.includes('<script>')

    );

  })()

`);

// ==========================================
// v0.8.2d - FINAL ARCHITECTURE TESTS
// ==========================================


// Dữ liệu kiểm thử độc lập

const finalProtocolFixture = `

  ptArticle({

    id: 'phacdo-final-test',

    diagnosisId: null,

    title: 'Bài thử nghiệm cấu trúc',

    categories: ['general'],

    keywords: 'test',

    scope: 'Dữ liệu kiểm thử phần mềm',

    chapters: [

      ptChapter('overview', [

        ptText('Nội dung thử nghiệm')

      ])

    ],

    references: [],

    quality: {

      development: 'implemented'

    }

  })

`;


// 1. Phát hiện sai phiên bản schema

test('Validator rejects unknown schema version', `

  (() => {

    const article = ${finalProtocolFixture};

    article.schemaVersion = 999;

    return !ptValidateArticle(article).valid;

  })()

`);


// 2. Phát hiện trùng ID chương

test('Validator rejects duplicate chapters', `

  (() => {

    const article = ${finalProtocolFixture};

    article.chapters.push(

      article.chapters[0]

    );

    return !ptValidateArticle(article).valid;

  })()

`);


// 3. Phát hiện bảng sai số cột

test('Validator rejects malformed table', `

  (() => {

    const article = ${finalProtocolFixture};

    article.chapters[0].blocks = [

      ptTable(

        ['Cột A', 'Cột B'],

        [['Chỉ có một cột']]

      )

    ];

    return !ptValidateArticle(article).valid;

  })()

`);


// 4. Phát hiện nhóm nội dung rỗng

test('Validator rejects empty nested group', `

  (() => {

    const article = ${finalProtocolFixture};

    article.chapters[0].blocks = [

      ptGroup('Nhóm rỗng', [])

    ];

    return !ptValidateArticle(article).valid;

  })()

`);


// 5. Phát hiện tham chiếu vòng

test('Validator rejects circular blocks', `

  (() => {

    const article = ${finalProtocolFixture};

    const group = ptGroup('Test', []);

    group.blocks.push(group);

    article.chapters[0].blocks = [group];

    return !ptValidateArticle(article).valid;

  })()

`);


// 6. Phát hiện URL không an toàn

test('Validator rejects unsafe references', `

  (() => {

    const article = ${finalProtocolFixture};

    article.references = [

      ptRef(

        'Nguồn thử nghiệm',

        'javascript:alert(1)'

      )

    ];

    return !ptValidateArticle(article).valid;

  })()

`);


// 7. Phát hiện ngày không tồn tại

test('Validator rejects invalid calendar date', `

  (() => {

    const article = ${finalProtocolFixture};

    article.updatedAt = '2026-02-30';

    return !ptValidateArticle(article).valid;

  })()

`);


// 8. Không tự công nhận kiểm định lâm sàng

test('Validator rejects false clinical validation', `

  (() => {

    const article = ${finalProtocolFixture};

    article.quality.clinical = 'validated';

    return !ptValidateArticle(article).valid;

  })()

`);


// 9. Bài đã triển khai phải có nội dung

test('Implemented article requires chapters', `

  (() => {

    const article = ${finalProtocolFixture};

    article.chapters = [];

    return !ptValidateArticle(article).valid;

  })()

`);


// 10. Bài độc lập có thể đọc bình thường

test('Independent article is readable', `

  (() => {

    const article = ${finalProtocolFixture};

    return (

      ptValidateArticle(article).valid &&

      ptHasContent(article) &&

      ptFindDiagnosis(article, []) === null

    );

  })()

`);


// 11. Hỗ trợ đồng thời bài đã viết và bài planned

test('Mixed protocol library states', `

  (() => {

    const first = ${finalProtocolFixture};

    const second = ${finalProtocolFixture};

    second.id = 'phacdo-final-test-second';

    second.quality.development = 'planned';

    second.chapters = [];

    const library = [first, second];

    return (

      ptValidateLibrary(library).valid &&

      library.filter(ptHasContent).length === 1

    );

  })()

`);


// 12. Hỗ trợ đầy đủ chín kiểu nội dung

test('Protocol supports all block types', `

  (() => {

    const article = ${finalProtocolFixture};

    article.chapters[0].blocks = [

      ptText('Đoạn văn'),

      ptHeading('Tiêu đề'),

      ptList(['Danh sách']),

      ptOrdered(['Danh sách theo thứ tự']),

      ptTable(['Cột'], [['Dữ liệu']]),

      ptNote('Ghi chú'),

      ptWarning('Cảnh báo'),

      ptAlgorithm(['Bước thử nghiệm']),

      ptGroup('Nhóm', [

        ptText('Nội dung lồng nhau')

      ])

    ];

    return ptValidateArticle(article).valid;

  })()

`);
// ==========================================
// v0.8.3a - PEDIATRIC SEPSIS
// ==========================================

test('Sepsis protocol structure', `
  (() => {
    const article = ptFindArticle(
      'phacdo-pediatric-sepsis'
    );

    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length >= 1 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);

test('Sepsis protocol diagnosis link', `
  ptGetRelatedArticles(
    'pediatric-sepsis',
    PROTOCOL_CATALOG
  ).some(
    article => article.id ===
      'phacdo-pediatric-sepsis'
  )
`);

test('Sepsis protocol all chapters render', `
  (() => {
    const article = ptFindArticle(
      'phacdo-pediatric-sepsis'
    );

    return article.chapters.every(
      (chapter, index) => {

        const html = ptRenderChapter(
          chapter,
          index
        );

        return (
          html.includes('<details') &&
          html.includes('<summary') &&
          html.includes(
            'pt-chapter-' + chapter.id
          )
        );

      }
    );
  })()
`);

test('Sepsis protocol treatment chapter', `
  (() => {
    const article = ptFindArticle(
      'phacdo-pediatric-sepsis'
    );

    const chapter = article.chapters.find(
      x => x.id === 'treatment'
    );

    return Boolean(
      chapter &&
      chapter.blocks.length > 0
    );
  })()
`);
// ==========================================
// v0.8.3b - PARDS TESTS
// ==========================================
test('PARDS protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-pards');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);

test('PARDS protocol diagnosis link', `
  ptGetRelatedArticles('pards', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-pards')
`);

test('PARDS protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-pards');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);

test('PARDS protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-pards');
    const chapter = article.chapters.find(
      x => x.id === 'treatment'
    );
    return Boolean(
      chapter &&
      chapter.blocks.length > 0 &&
      ptRenderChapter(chapter, 6).includes('pt-table')
    );
  })()
`);

test('PARDS protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-pards');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.3c - ANAPHYLAXIS TESTS
// ==========================================
test('Anaphylaxis protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-anaphylaxis');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Anaphylaxis protocol diagnosis link', `
  ptGetRelatedArticles('anaphylaxis', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-anaphylaxis')
`);
test('Anaphylaxis protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-anaphylaxis');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Anaphylaxis protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-anaphylaxis');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('Adrenaline') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('Anaphylaxis protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-anaphylaxis');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.4a - KAWASAKI TESTS
// ==========================================
test('Kawasaki protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-kawasaki');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Kawasaki protocol diagnosis link', `
  ptGetRelatedArticles('kawasaki', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-kawasaki')
`);
test('Kawasaki protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-kawasaki');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Kawasaki protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-kawasaki');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('IVIG') &&
      html.includes('Aspirin') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('Kawasaki protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-kawasaki');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.4b - INFECTIVE ENDOCARDITIS TESTS
// ==========================================
test('Endocarditis protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-infective-endocarditis');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Endocarditis protocol diagnosis link', `
  ptGetRelatedArticles('infective-endocarditis', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-infective-endocarditis')
`);
test('Endocarditis protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-infective-endocarditis');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Endocarditis protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-infective-endocarditis');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('Vancomycin') &&
      html.includes('Điều trị ngoại khoa') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('Endocarditis protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-infective-endocarditis');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-investigations') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.4c - ACUTE RHEUMATIC FEVER TESTS
// ==========================================
test('Rheumatic fever protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-acute-rheumatic-fever');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Rheumatic fever protocol diagnosis link', `
  ptGetRelatedArticles('acute-rheumatic-fever', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-acute-rheumatic-fever')
`);
test('Rheumatic fever protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-acute-rheumatic-fever');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Rheumatic fever protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-acute-rheumatic-fever');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('Benzathine penicillin G') &&
      html.includes('Sydenham') &&
      html.includes('Dự phòng kháng sinh thứ phát') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('Rheumatic fever protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-acute-rheumatic-fever');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-investigations') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.5a - PEDIATRIC TUBERCULOSIS TESTS
// ==========================================
test('Tuberculosis protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-pediatric-tb');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Tuberculosis protocol diagnosis link', `
  ptGetRelatedArticles('pediatric-tb', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-pediatric-tb')
`);
test('Tuberculosis protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-pediatric-tb');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Tuberculosis protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-pediatric-tb');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('Isoniazid') &&
      html.includes('Rifampicin') &&
      html.includes('Điều trị lao màng não') &&
      html.includes('Tiếp cận lao kháng thuốc') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('Tuberculosis protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-pediatric-tb');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-investigations') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-prognosis') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.5b - HAND FOOT MOUTH DISEASE TESTS
// ==========================================
test('HFMD protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-hfmd');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('HFMD protocol diagnosis link', `
  ptGetRelatedArticles('hfmd', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-hfmd')
`);
test('HFMD protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-hfmd');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('HFMD protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-hfmd');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('Phenobarbital') &&
      html.includes('IVIG') &&
      html.includes('Milrinone') &&
      html.includes('Điều trị độ 4') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('HFMD protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-hfmd');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-classification') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.5c - MIS-C TESTS
// ==========================================
test('MIS-C protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-misc');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('MIS-C protocol diagnosis link', `
  ptGetRelatedArticles('misc', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-misc')
`);
test('MIS-C protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-misc');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('MIS-C protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-misc');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('IVIG') &&
      html.includes('Methylprednisolone') &&
      html.includes('Anakinra') &&
      html.includes('Aspirin') &&
      html.includes('Chống đông liều điều trị') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('MIS-C protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-misc');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-investigations') &&
      html.includes('pt-chapter-classification') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.5d - HLH TESTS
// ==========================================
test('HLH protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-hlh');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length >= 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('HLH protocol diagnosis link', `
  ptGetRelatedArticles('hlh', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-hlh')
`);
test('HLH protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-hlh');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('HLH protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-hlh');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('HLH-94') &&
      html.includes('HLH-2004') &&
      html.includes('Etoposide') &&
      html.includes('Emapalumab') &&
      html.includes('Anakinra') &&
      html.includes('Rituximab') &&
      html.includes('HSCT') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('HLH protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-hlh');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-pathophysiology') &&
      html.includes('pt-chapter-investigations') &&
      html.includes('pt-chapter-classification') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.6a - NEPHROTIC SYNDROME TESTS
// ==========================================
test('Nephrotic syndrome protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-hcth');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Nephrotic syndrome protocol diagnosis link', `
  ptGetRelatedArticles('hcth', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-hcth')
`);
test('Nephrotic syndrome protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-hcth');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Nephrotic syndrome protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-hcth');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('KDIGO 2025') &&
      html.includes('Prednisolone'.toLowerCase()) &&
      html.includes('Cyclosporine') &&
      html.includes('Tacrolimus') &&
      html.includes('Rituximab') &&
      html.includes('Albumin') &&
      html.includes('SRNS') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('Nephrotic syndrome protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-hcth');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-pathophysiology') &&
      html.includes('pt-chapter-investigations') &&
      html.includes('pt-chapter-classification') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.6b - ACUTE KIDNEY INJURY TESTS
// ==========================================
test('AKI protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-aki');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('AKI protocol diagnosis link', `
  ptGetRelatedArticles('aki', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-aki')
`);
test('AKI protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-aki');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('AKI protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-aki');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('Furosemide') &&
      html.includes('Tăng kali máu') &&
      html.includes('AEIOU') &&
      html.includes('CRRT') &&
      html.includes('CVVHDF') &&
      html.includes('Net ultrafiltration') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('AKI protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-aki');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-pathophysiology') &&
      html.includes('pt-chapter-investigations') &&
      html.includes('pt-chapter-classification') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-chapter-prognosis') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.7a - DIABETIC KETOACIDOSIS TESTS
// ==========================================
test('DKA protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-dka');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('DKA protocol diagnosis link', `
  ptGetRelatedArticles('dka', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-dka')
`);
test('DKA protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-dka');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);

test('DKA protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-dka');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6).toLowerCase();
    return [
      'insulin',
      'bù dịch ban đầu',
      'two-bag system',
      'điều trị rối loạn kali',
      'bicarbonate',
      'tổn thương não',
      'mannitol',
      'nacl 3%',
      'chuyển tiếp sang insulin dưới da',
      'pt-warning',
      'pt-table'
    ].every(keyword => html.includes(keyword));
  })()
`);

test('DKA protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-dka');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-pathophysiology') &&
      html.includes('pt-chapter-investigations') &&
      html.includes('pt-chapter-classification') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-chapter-prognosis') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.7b - HYPERGLYCEMIC HYPEROSMOLAR STATE
// ==========================================
test('HHS protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-hhs');
    return (
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('HHS protocol diagnosis link', `
  ptGetRelatedArticles('hhs', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-hhs')
`);
test('HHS protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-hhs');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('HHS protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-hhs');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6);
    return (
      html.includes('Hồi sức dịch ban đầu') &&
      html.includes('Bù mất dịch qua nước tiểu') &&
      html.includes('Insulin tĩnh mạch') &&
      html.includes('0,025-0,05 UI/kg/giờ') &&
      html.includes('Điều trị thiếu hụt kali') &&
      html.includes('Điều trị thể hỗn hợp DKA/HHS') &&
      html.includes('Điều trị tiêu cơ vân') &&
      html.includes('Dự phòng và điều trị huyết khối') &&
      html.includes('pt-warning') &&
      html.includes('pt-table')
    );
  })()
`);
test('HHS protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-hhs');
    const html = ptRenderTOC(article.chapters, true);
    return (
      html.includes('pt-chapter-pathophysiology') &&
      html.includes('pt-chapter-investigations') &&
      html.includes('pt-chapter-classification') &&
      html.includes('pt-chapter-treatment') &&
      html.includes('pt-chapter-complications') &&
      html.includes('pt-chapter-monitoring') &&
      html.includes('pt-chapter-prognosis') &&
      html.includes('pt-references')
    );
  })()
`);

// ==========================================
// v0.8.8a - NEONATAL SEPSIS TESTS
// ==========================================
test('Neonatal sepsis protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-neonatal-sepsis');
    return Boolean(
      article &&
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length > 0 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Neonatal sepsis protocol diagnosis link', `
  ptGetRelatedArticles('neonatal-sepsis', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-neonatal-sepsis')
`);
test('Neonatal sepsis protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-neonatal-sepsis');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Neonatal sepsis protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-neonatal-sepsis');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6).toLowerCase();
    return [
      'ampicillin',
      'gentamicin',
      'vancomycin',
      'kháng sinh kinh nghiệm trong eos',
      'kháng sinh kinh nghiệm trong los',
      'viêm màng não sơ sinh',
      'hồi sức huyết động',
      'thuốc hỗ trợ tuần hoàn',
      'kiểm soát nguồn nhiễm',
      'nice 2026',
      'antimicrobial stewardship',
      'pt-warning',
      'pt-table'
    ].every(keyword => html.includes(keyword));
  })()
`);
test('Neonatal sepsis protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-neonatal-sepsis');
    const html = ptRenderTOC(article.chapters, true);
    return [
      'pt-chapter-pathophysiology',
      'pt-chapter-investigations',
      'pt-chapter-classification',
      'pt-chapter-treatment',
      'pt-chapter-complications',
      'pt-chapter-monitoring',
      'pt-chapter-prognosis',
      'pt-references'
    ].every(target => html.includes(target));
  })()
`);

// ==========================================
// v0.8.8b - NEONATAL HIE TESTS
// ==========================================
test('Neonatal HIE protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-neonatal-hie');
    return Boolean(
      article &&
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length >= 5 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Neonatal HIE protocol diagnosis link', `
  ptGetRelatedArticles('neonatal-hie', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-neonatal-hie')
`);
test('Neonatal HIE protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-neonatal-hie');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Neonatal HIE protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-neonatal-hie');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6).toLowerCase();
    return [
      'therapeutic hypothermia',
      'aap 2026',
      'ilcor 2025',
      '6 giờ',
      '72 giờ',
      '33,5-34,5°c',
      'rewarming',
      'phenobarbital',
      'co giật kháng trị',
      'eeg',
      'hồi sức huyết động',
      'pt-warning',
      'pt-table'
    ].every(keyword => html.includes(keyword));
  })()
`);
test('Neonatal HIE protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-neonatal-hie');
    const html = ptRenderTOC(article.chapters, true);
    return [
      'pt-chapter-overview',
      'pt-chapter-pathophysiology',
      'pt-chapter-clinical',
      'pt-chapter-investigations',
      'pt-chapter-differential',
      'pt-chapter-classification',
      'pt-chapter-treatment',
      'pt-chapter-complications',
      'pt-chapter-monitoring',
      'pt-chapter-prognosis',
      'pt-chapter-pearls',
      'pt-references'
    ].every(target => html.includes(target));
  })()
`);

// ==========================================
// v0.8.8c - NECROTIZING ENTEROCOLITIS TESTS
// ==========================================
test('NEC protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-nec');
    return Boolean(
      article &&
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length >= 5 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('NEC protocol diagnosis link', `
  ptGetRelatedArticles('nec', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-nec')
`);
test('NEC protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-nec');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('NEC protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-nec');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6).toLowerCase();
    const required = [
      'npo',
      'giảm áp dạ dày',
      'ampicillin',
      'gentamicin',
      'metronidazole',
      'hồi sức dịch',
      'dinh dưỡng tĩnh mạch',
      'chỉ định ngoại khoa',
      'peritoneal drainage',
      'laparotomy',
      'nuôi ăn lại',
      'short bowel syndrome',
      'pt-warning',
      'pt-table'
    ];
    const missing = required.filter(keyword => !html.includes(keyword));
    if (missing.length) throw new Error('Missing: ' + missing.join(', '));
    return true;
  })()
`);
test('NEC protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-nec');
    const html = ptRenderTOC(article.chapters, true);
    return article.chapters.every(chapter =>
      html.includes('pt-chapter-' + chapter.id)
    ) && html.includes('pt-references');
  })()
`);

// ==========================================
// v0.8.8c - EXTENDED PROTOCOL CATALOG
// ==========================================
test('SLE protocol catalog registration', `
  (() => {
    const article = ptFindArticle('phacdo-sle');
    if (!article) throw new Error('Missing article: phacdo-sle');
    const report = ptValidateArticle(article);
    if (!report.valid) throw new Error(report.errors.join('; '));
    if (article.quality?.clinical !== 'unvalidated') {
      throw new Error('Invalid clinical quality status');
    }
    if (!article.categories.includes('immunology')) {
      throw new Error('Missing immunology category: ' + article.categories.join(', '));
    }
    return true;
  })()
`);
test('Still disease protocol catalog registration', `
  (() => {
    const article = ptFindArticle('phacdo-still-disease');
    if (!article) throw new Error('Missing article: phacdo-still-disease');
    const report = ptValidateArticle(article);
    if (!report.valid) throw new Error(report.errors.join('; '));
    if (article.quality?.clinical !== 'unvalidated') {
      throw new Error('Invalid clinical quality status');
    }
    if (!article.categories.includes('immunology')) {
      throw new Error('Missing immunology category: ' + article.categories.join(', '));
    }
    return true;
  })()
`);

// ==========================================
// v0.8.8d - CONGENITAL CMV TESTS
// ==========================================
test('Congenital CMV protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-congenital-cmv');
    return Boolean(
      article &&
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length >= 5 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Congenital CMV protocol diagnosis link', `
  ptGetRelatedArticles('congenital-cmv', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-congenital-cmv')
`);
test('Congenital CMV protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-congenital-cmv');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Congenital CMV protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-congenital-cmv');
    const chapter = article.chapters.find(x => x.id === 'treatment');
    if (!chapter) return false;
    const html = ptRenderChapter(chapter, 6).toLowerCase();
    const required = [
      'valganciclovir',
      'ganciclovir',
      'aap 2026',
      '6 tháng',
      '6 tuần',
      '16 mg/kg/lần',
      '6 mg/kg/lần',
      'snhl',
      'độc tính huyết học',
      'chức năng thận',
      'can thiệp thính học',
      'pt-warning',
      'pt-table'
    ];
    const missing = required.filter(keyword => !html.includes(keyword));
    if (missing.length) throw new Error('Missing: ' + missing.join(', '));
    return true;
  })()
`);
test('Congenital CMV protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-congenital-cmv');
    const html = ptRenderTOC(article.chapters, true);
    return article.chapters.every(chapter =>
      html.includes('pt-chapter-' + chapter.id)
    ) && html.includes('pt-references');
  })()
`);

// ==========================================
// v0.8.9a - PEDIATRIC ASTHMA TESTS
// ==========================================
test('Pediatric asthma protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-asthma');
    return Boolean(
      article &&
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length >= 5 &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);
test('Pediatric asthma protocol diagnosis link', `
  ptGetRelatedArticles('asthma', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-asthma')
`);
test('Pediatric asthma protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-asthma');
    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);
      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);
test('Pediatric asthma protocol treatment chapter', `
  (() => {
    const article = ptFindArticle('phacdo-asthma');
    const chapter = article.chapters.find(
      x => x.id === 'treatment'
    );
    if (!chapter) return false;

    const html = ptRenderChapter(chapter, 6).toLowerCase();

    const required = [
      'gina 2026',
      'ics',
      'air',
      'mart',
      'ics-formoterol',
      'salbutamol',
      'ipratropium',
      'prednisolone',
      'magnesium sulfate',
      'lactate',
      'omalizumab',
      'dupilumab',
      'hfnc',
      'picu',
      'auto-peep',
      'bẫy khí',
      'pt-warning',
      'pt-table'
    ];

    const missing = required.filter(
      keyword => !html.includes(keyword)
    );

    if (missing.length) {
      throw new Error('Missing: ' + missing.join(', '));
    }

    return true;
  })()
`);
test('Pediatric asthma protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-asthma');
    const html = ptRenderTOC(article.chapters, true);

    return article.chapters.every(chapter =>
      html.includes('pt-chapter-' + chapter.id)
    ) && html.includes('pt-references');
  })()
`);

// ==========================================
// v0.8.9b - AUTOIMMUNE ENCEPHALITIS TESTS
// ==========================================
test('Autoimmune encephalitis protocol structure', `
  (() => {
    const article = ptFindArticle(
      'phacdo-autoimmune-encephalitis'
    );

    return Boolean(
      article &&
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length >= 4 &&
      article.quality.development === 'implemented' &&
      article.quality.evidence === 'preliminary' &&
      article.quality.software === 'tested' &&
article.quality.testVersion === '0.8.10c' &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);

test('Autoimmune encephalitis protocol chapter order', `
  (() => {
    const article = ptFindArticle(
      'phacdo-autoimmune-encephalitis'
    );

    if (!article) return false;

    const expected = [
      'overview',
      'pathophysiology',
      'clinical',
      'investigations',
      'differential',
      'classification',
      'treatment',
      'complications',
      'monitoring',
      'prognosis',
      'pearls'
    ];

    return article.chapters.map(
      chapter => chapter.id
    ).join('|') === expected.join('|');
  })()
`);

test('Autoimmune encephalitis protocol all chapters render', `
  (() => {
    const article = ptFindArticle(
      'phacdo-autoimmune-encephalitis'
    );

    if (!article) return false;

    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);

      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);

test('Autoimmune encephalitis protocol clinical content', `
  (() => {
    const article = ptFindArticle(
      'phacdo-autoimmune-encephalitis'
    );

    if (!article) return false;

    const html = article.chapters.map(
      (chapter, index) => ptRenderChapter(chapter, index)
    ).join(' ').toLowerCase();

    const required = [
      'nmdar',
      'glun1',
      'cellucci',
      'hsv',
      'acyclovir',
      'eeg',
      'mri',
      'dịch não tủy',
      'catatonia',
      'loạn động',
      'methylprednisolone',
      'ivig',
      'plex',
      'rituximab',
      'cyclophosphamide',
      'anti-hbc',
      'giảm thông khí',
      'phục hồi chức năng',
      'pt-warning',
      'pt-table'
    ];

    const missing = required.filter(
      keyword => !html.includes(keyword)
    );

    if (missing.length) {
      throw new Error('Missing: ' + missing.join(', '));
    }

    return true;
  })()
`);

test('Autoimmune encephalitis protocol TOC integration', `
  (() => {
    const article = ptFindArticle(
      'phacdo-autoimmune-encephalitis'
    );

    if (!article) return false;

    const html = ptRenderTOC(article.chapters, true);

    return article.chapters.every(chapter =>
      html.includes('pt-chapter-' + chapter.id)
    ) && html.includes('pt-references');
  })()
`);

// ==========================================
// v0.8.9c - PEDIATRIC ACUTE LIVER FAILURE
// ==========================================
test('PALF protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-palf');

    return Boolean(
      article &&
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length >= 3 &&
      article.quality.development === 'implemented' &&
      article.quality.evidence === 'preliminary' &&
      article.quality.software === 'tested' &&
article.quality.testVersion === '0.8.10c' &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);

test('PALF protocol chapter order', `
  (() => {
    const article = ptFindArticle('phacdo-palf');

    if (!article) return false;

    const expected = [
      'overview',
      'pathophysiology',
      'clinical',
      'investigations',
      'differential',
      'classification',
      'treatment',
      'complications',
      'monitoring',
      'prognosis',
      'pearls'
    ];

    return article.chapters.map(
      chapter => chapter.id
    ).join('|') === expected.join('|');
  })()
`);

test('PALF protocol all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-palf');

    if (!article) return false;

    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);

      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);

test('PALF protocol clinical content', `
  (() => {
    const article = ptFindArticle('phacdo-palf');

    if (!article) return false;

    const html = article.chapters.map(
      (chapter, index) => ptRenderChapter(chapter, index)
    ).join(' ').toLowerCase();

    const required = [
      'inr',
      'vitamin k',
      'ammonia',
      'glucose',
      'lactate',
      'bệnh não gan',
      'phù não',
      'paracetamol',
      'n-acetylcysteine',
      'rumack-matthew',
      'ffp',
      'crrt',
      'wilson',
      'gald',
      'hlh',
      'hsv',
      'ghép gan',
      'pt-warning',
      'pt-table'
    ];

    const missing = required.filter(
      keyword => !html.includes(keyword)
    );

    if (missing.length) {
      throw new Error('Missing: ' + missing.join(', '));
    }

    return true;
  })()
`);

test('PALF protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-palf');

    if (!article) return false;

    const html = ptRenderTOC(article.chapters, true);

    return article.chapters.every(chapter =>
      html.includes('pt-chapter-' + chapter.id)
    ) && html.includes('pt-references');
  })()
`);

// ==========================================
// v0.8.9d - PEDIATRIC ACUTE PANCREATITIS
// ==========================================
test('Acute pancreatitis protocol structure', `
  (() => {
    const article = ptFindArticle(
      'phacdo-acute-pancreatitis'
    );

    return Boolean(
      article &&
      ptValidateArticle(article).valid &&
      ptHasContent(article) &&
      article.chapters.length === 11 &&
      article.references.length >= 4 &&
      article.quality.development === 'implemented' &&
      article.quality.evidence === 'preliminary' &&
      article.quality.software === 'tested' &&
article.quality.testVersion === '0.8.10c' &&
      article.quality.clinical === 'unvalidated'
    );
  })()
`);

test('Acute pancreatitis protocol chapter order', `
  (() => {
    const article = ptFindArticle(
      'phacdo-acute-pancreatitis'
    );

    if (!article) return false;

    const expected = [
      'overview',
      'pathophysiology',
      'clinical',
      'investigations',
      'differential',
      'classification',
      'treatment',
      'complications',
      'monitoring',
      'prognosis',
      'pearls'
    ];

    return article.chapters.map(
      chapter => chapter.id
    ).join('|') === expected.join('|');
  })()
`);

test('Acute pancreatitis all chapters render', `
  (() => {
    const article = ptFindArticle(
      'phacdo-acute-pancreatitis'
    );

    if (!article) return false;

    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);

      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);

test('Acute pancreatitis clinical content', `
  (() => {
    const article = ptFindArticle(
      'phacdo-acute-pancreatitis'
    );

    if (!article) return false;

    const html = article.chapters.map(
      (chapter, index) => ptRenderChapter(chapter, index)
    ).join(' ').toLowerCase();

    const required = [
      'insppire',
      'lipase',
      'amylase',
      'uln',
      '48 giờ',
      'suy cơ quan',
      'triglyceride',
      'mrcp',
      'ercp',
      'hoại tử',
      'won',
      'nang giả tụy',
      'ringer lactate',
      'quá tải dịch',
      'dinh dưỡng đường tiêu hóa',
      'kháng sinh dự phòng',
      'step-up',
      'elastase',
      'pt-warning',
      'pt-table'
    ];

    const missing = required.filter(
      keyword => !html.includes(keyword)
    );

    if (missing.length) {
      throw new Error(
        'Missing: ' + missing.join(', ')
      );
    }

    return true;
  })()
`);

test('Acute pancreatitis protocol TOC integration', `
  (() => {
    const article = ptFindArticle(
      'phacdo-acute-pancreatitis'
    );

    if (!article) return false;

    const html = ptRenderTOC(article.chapters, true);

    return article.chapters.every(chapter =>
      html.includes('pt-chapter-' + chapter.id)
    ) && html.includes('pt-references');
  })()
`);

// ==========================================
// v0.8.9e - CHILDHOOD-ONSET SLE
// ==========================================
test('SLE protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-sle');
    if (!article) throw new Error('Missing article: phacdo-sle');
    const report = ptValidateArticle(article);
    if (!report.valid) throw new Error(report.errors.join('; '));
    if (!ptHasContent(article)) throw new Error('Missing content');
    if (article.diagnosisId !== 'sle') throw new Error('Invalid diagnosisId');
    if (article.chapters.length !== 11) throw new Error('Invalid chapter count');
    if (article.references.length < 5) throw new Error('Insufficient references');
    if (article.quality.clinical !== 'unvalidated') throw new Error('Invalid clinical status');
    return true;
  })()
`);

test('SLE protocol chapter order', `
  (() => {
    const article = ptFindArticle('phacdo-sle');

    if (!article) return false;

    const expected = [
      'overview',
      'pathophysiology',
      'clinical',
      'investigations',
      'differential',
      'classification',
      'treatment',
      'complications',
      'monitoring',
      'prognosis',
      'pearls'
    ];

    return article.chapters.map(
      chapter => chapter.id
    ).join('|') === expected.join('|');
  })()
`);

test('SLE all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-sle');

    if (!article) return false;

    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);

      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);

test('SLE clinical content', `
  (() => {
    const article = ptFindArticle('phacdo-sle');

    if (!article) return false;

    const html = article.chapters.map(
      (chapter, index) => ptRenderChapter(chapter, index)
    ).join(' ').toLowerCase();

    const required = [
      'eular/acr 2019',
      'slicc 2012',
      'anti-dsdna',
      'anti-sm',
      'c3',
      'c4',
      'sledai-2k',
      'upcr',
      'isn/rps',
      'sinh thiết thận',
      'hydroxychloroquine',
      'methylprednisolone',
      'mycophenolate',
      'cyclophosphamide',
      'belimumab',
      'rituximab',
      'tacrolimus',
      'phospholipid',
      'mas',
      'tma',
      'ferritin',
      'tăng trưởng',
      'dậy thì',
      'pt-warning',
      'pt-table'
    ];

    const missing = required.filter(
      keyword => !html.includes(keyword)
    );

    if (missing.length) {
      throw new Error(
        'Missing: ' + missing.join(', ')
      );
    }

    return true;
  })()
`);

test('SLE protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-sle');

    if (!article) return false;

    const html = ptRenderTOC(article.chapters, true);

    return article.chapters.every(chapter =>
      html.includes('pt-chapter-' + chapter.id)
    ) && html.includes('pt-references');
  })()
`);

// ==========================================
// v0.8.9f - STILL DISEASE / SYSTEMIC JIA
// ==========================================
test('Still disease protocol structure', `
  (() => {
    const article = ptFindArticle('phacdo-still-disease');
    if (!article) throw new Error('Missing article: phacdo-still-disease');
    const report = ptValidateArticle(article);
    if (!report.valid) throw new Error(report.errors.join('; '));
    if (!ptHasContent(article)) throw new Error('Missing content');
    if (article.diagnosisId !== 'still-disease') throw new Error('Invalid diagnosisId');
    if (article.chapters.length !== 11) throw new Error('Invalid chapter count');
    if (article.references.length < 5) throw new Error('Insufficient references');
    if (article.quality.clinical !== 'unvalidated') throw new Error('Invalid clinical status');
    return true;
  })()
`);

test('Still disease protocol chapter order', `
  (() => {
    const article = ptFindArticle('phacdo-still-disease');

    if (!article) return false;

    const expected = [
      'overview',
      'pathophysiology',
      'clinical',
      'investigations',
      'differential',
      'classification',
      'treatment',
      'complications',
      'monitoring',
      'prognosis',
      'pearls'
    ];

    return article.chapters.map(
      chapter => chapter.id
    ).join('|') === expected.join('|');
  })()
`);

test('Still disease all chapters render', `
  (() => {
    const article = ptFindArticle('phacdo-still-disease');

    if (!article) return false;

    return article.chapters.every((chapter, index) => {
      const html = ptRenderChapter(chapter, index);

      return (
        html.includes('<details') &&
        html.includes('<summary') &&
        html.includes('pt-chapter-' + chapter.id)
      );
    });
  })()
`);

test('Still disease clinical content', `
  (() => {
    const article = ptFindArticle('phacdo-still-disease');

    if (!article) return false;

    const html = article.chapters.map(
      (chapter, index) => ptRenderChapter(chapter, index)
    ).join(' ').toLowerCase();

    const required = [
      'sjia',
      'il-1',
      'il-6',
      'il-18',
      'ferritin',
      'mas',
      'hlh-2004',
      '684',
      '181',
      '48',
      '156',
      '360',
      'fibrinogen',
      'triglyceride',
      'anakinra',
      'canakinumab',
      'tocilizumab',
      'cyclosporine',
      'emapalumab',
      'still-ld',
      'tăng áp động mạch phổi',
      'ngón tay dùi trống',
      'pt-warning',
      'pt-table'
    ];

    const missing = required.filter(
      keyword => !html.includes(keyword)
    );

    if (missing.length) {
      throw new Error(
        'Missing: ' + missing.join(', ')
      );
    }

    return true;
  })()
`);

test('Still disease protocol TOC integration', `
  (() => {
    const article = ptFindArticle('phacdo-still-disease');

    if (!article) return false;

    const html = ptRenderTOC(article.chapters, true);

    return article.chapters.every(chapter =>
      html.includes('pt-chapter-' + chapter.id)
    ) && html.includes('pt-references');
  })()
`);
// ==========================================
// v0.8.10a - SLE CROSS LINK
// ==========================================
test('SLE protocol diagnosis link', `
  ptGetRelatedArticles('sle', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-sle')
`);
test('SLE protocol reverse diagnosis link', `
  (() => {
    const article = ptFindArticle('phacdo-sle');
    const diagnoses = [{id:'sle',title:'Lupus ban đỏ hệ thống'}];
    const diagnosis = ptFindDiagnosis(article, diagnoses);
    return Boolean(diagnosis && diagnosis.id === 'sle');
  })()
`);
// ==========================================
// v0.8.10b - STILL DISEASE CROSS LINK
// ==========================================
test('Still disease protocol diagnosis link', `
  ptGetRelatedArticles('still-disease', PROTOCOL_CATALOG)
    .some(article => article.id === 'phacdo-still-disease')
`);
test('Still disease protocol reverse diagnosis link', `
  (() => {
    const article = ptFindArticle('phacdo-still-disease');
    const diagnoses = [{id:'still-disease',title:'Bệnh Still'}];
    const diagnosis = ptFindDiagnosis(article, diagnoses);
    return Boolean(diagnosis && diagnosis.id === 'still-disease');
  })()
`);
// ==========================================
// v0.8.10d - QUALITY REGRESSION
// ==========================================

test('Protocol library quality v0.8.10d', `
  PROTOCOL_CATALOG.length === 24 &&
  PROTOCOL_CATALOG.every(article =>
    article.quality.development === 'implemented' &&
    article.quality.evidence === 'preliminary' &&
    article.quality.software === 'tested' &&
    article.quality.testVersion === '0.8.10c' &&
    article.quality.clinical === 'unvalidated'
  )
`);

// ==========================================
// TỔNG KẾT
// ==========================================

console.log(
  '\\nPROTOCOL TEST SUMMARY'
);

console.log('PASS:', pass);
console.log('FAIL:', fail);

process.exitCode = fail > 0 ? 1 : 0;
