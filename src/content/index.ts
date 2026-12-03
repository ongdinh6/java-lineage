import { boot } from './boot'
import { core } from './core'
import { oop } from './oop'
import { patterns } from './patterns'
import { solid } from './solid'
import { spring } from './spring'
import { t, type Article, type Branch, type BranchId, type L, type Scenario } from './types'

export * from './types'

/** Order matters: the family tree lays branches out left to right in this order. */
export const branches: Branch[] = [
  {
    id: 'core',
    name: 'Java Core',
    parent: null,
    blurb: t('JVM, collections, đa luồng, stream', 'JVM, collections, concurrency, streams'),
  },
  {
    id: 'oop',
    name: 'OOP',
    parent: null,
    blurb: t('Bốn tính chất, interface, composition', 'Four pillars, interfaces, composition'),
  },
  {
    id: 'solid',
    name: 'SOLID',
    parent: 'oop',
    blurb: t('Năm nguyên tắc thiết kế class', 'Five principles of class design'),
  },
  {
    id: 'patterns',
    name: 'Design Patterns',
    parent: 'solid',
    blurb: t('Singleton, Strategy, Proxy, Observer', 'Singleton, Strategy, Proxy, Observer'),
  },
  {
    id: 'spring',
    name: 'Spring Framework',
    parent: null,
    blurb: t('IoC, bean, AOP, transaction', 'IoC, beans, AOP, transactions'),
  },
  {
    id: 'boot',
    name: 'Spring Boot',
    parent: 'spring',
    blurb: t('Auto-config, REST, JPA, bảo mật', 'Auto-config, REST, JPA, security'),
  },
]

export const articles: Article[] = [...core, ...oop, ...solid, ...patterns, ...spring, ...boot]

const articleById = new Map(articles.map((a) => [a.id, a]))
const branchById = new Map(branches.map((b) => [b.id, b]))

export const findArticle = (id: string) => articleById.get(id)
export const getBranch = (id: BranchId) => branchById.get(id)!
export const articlesOf = (id: BranchId) => articles.filter((a) => a.branch === id)
export const mustKnow = articles.filter((a) => a.weight === 'must')

/** 1 for a branch that comes straight from Java, +1 for each ancestor. */
export function depthOf(id: BranchId): number {
  const parent = getBranch(id).parent
  return parent ? depthOf(parent) + 1 : 1
}

/** Ties between articles in different branches: "this idea is why that one works". */
const kinships: { a: string; b: string; why: L }[] = [
  { a: 'dip', b: 'ioc-di', why: t('IoC container là cách Spring giúp bạn giữ nguyên tắc D', 'The IoC container is how Spring helps you keep the D') },
  { a: 'proxy', b: 'aop', why: t('Spring AOP chạy bằng proxy', 'Spring AOP runs on proxies') },
  { a: 'proxy', b: 'transactional', why: t('Transaction được mở và đóng bởi proxy', 'A proxy opens and closes the transaction') },
  { a: 'ocp', b: 'strategy', why: t('Strategy là cách quen thuộc để đạt được nguyên tắc O', 'Strategy is a familiar way to achieve the O') },
  { a: 'composition', b: 'strategy', why: t('Strategy thay kế thừa bằng composition', 'Strategy replaces inheritance with composition') },
  { a: 'composition', b: 'lsp', why: t('Khi vi phạm LSP, composition thường là lối ra', 'When LSP breaks, composition is often the way out') },
  { a: 'abstract-vs-interface', b: 'dip', why: t('Trừu tượng trong nguyên tắc D thường là interface', 'The abstraction in the D is usually an interface') },
  { a: 'abstract-vs-interface', b: 'isp', why: t('ISP bàn về kích thước của interface', 'ISP is about how big an interface should be') },
  { a: 'singleton', b: 'bean-lifecycle', why: t('Cùng tên nhưng khác phạm vi: class loader và container', 'Same name, different scope: class loader versus container') },
  { a: 'concurrency', b: 'singleton', why: t('Double-checked locking cần volatile', 'Double-checked locking needs volatile') },
  { a: 'exceptions', b: 'transactional', why: t('Loại exception quyết định rollback hay commit', 'The exception type decides rollback or commit') },
  { a: 'exceptions', b: 'rest-errors', why: t('Exception nghiệp vụ được đổi thành mã HTTP', 'Business exceptions become HTTP codes') },
  { a: 'observer', b: 'transactional', why: t('Listener có thể chờ commit xong mới chạy', 'A listener can wait for the commit') },
  { a: 'ioc-di', b: 'auto-configuration', why: t('Auto-configuration thêm bean vào container', 'Auto-configuration adds beans to the container') },
  { a: 'transactional', b: 'n-plus-one', why: t('Quan hệ lười chỉ nạp được khi session còn mở', 'Lazy relations load only while the session is open') },
  { a: 'jvm-memory', b: 'security-jwt', why: t('SecurityContext mặc định nằm trong ThreadLocal', 'SecurityContext lives in a ThreadLocal by default') },
]

/** Names that fit a box in the family tree, for titles that do not. */
const shortTitles: Record<string, L> = {
  'jvm-memory': t('Bộ nhớ JVM và GC', 'JVM memory and GC'),
  hashmap: t('Bên trong HashMap', 'Inside HashMap'),
  concurrency: t('Đa luồng', 'Concurrency'),
  exceptions: t('Exception', 'Exceptions'),
  'four-pillars': t('Bốn tính chất OOP', 'The four pillars'),
  ocp: t('O: mở rộng, không sửa đổi', 'O: extend, do not modify'),
  lsp: t('L: class con thay được class cha', 'L: subclasses stand in'),
  isp: t('I: interface nhỏ', 'I: small interfaces'),
  singleton: t('Singleton', 'Singleton'),
  strategy: t('Strategy', 'Strategy'),
  proxy: t('Proxy', 'Proxy'),
  observer: t('Observer', 'Observer'),
  'ioc-di': t('IoC và DI', 'IoC and DI'),
  aop: t('AOP', 'AOP'),
  transactional: t('@Transactional', '@Transactional'),
  'auto-configuration': t('Auto-configuration', 'Auto-configuration'),
  'rest-errors': t('REST API và xử lý lỗi', 'REST APIs and errors'),
}
export const shortTitle = (article: Article) => shortTitles[article.id] ?? article.title

export function kinOf(id: string): { article: Article; why: L }[] {
  return kinships
    .filter((k) => k.a === id || k.b === id)
    .map((k) => ({ article: articleById.get(k.a === id ? k.b : k.a)!, why: k.why }))
}

/** Questions that are not tied to one article. */
export const selfIntro: Scenario = {
  id: 'self-intro',
  q: t('Bạn hãy giới thiệu ngắn về bản thân.', 'Tell me a little about yourself.'),
  points: [
    t('Số năm kinh nghiệm và công nghệ chính, trong một câu', 'Years of experience and main stack, in one sentence'),
    t('Một dự án gần đây và vai trò cụ thể của bạn', 'One recent project and your exact role in it'),
    t('Một kết quả hoặc vấn đề bạn đã tự giải quyết', 'One result or problem you solved yourself'),
    t('Lý do bạn quan tâm tới vị trí này', 'Why this position interests you'),
  ],
  followUp: {
    q: t('Phần nào trong dự án đó bạn muốn làm lại khác đi?', 'What would you do differently in that project?'),
    a: t(
      'Chọn một quyết định kỹ thuật thật, nói bối cảnh lúc đó, hậu quả, và cách bạn sẽ làm bây giờ. Tránh đổ lỗi cho người khác.',
      'Pick a real technical decision, give the context, the consequence, and what you would do now. Avoid blaming others.',
    ),
  },
  related: [],
}

export const scenarios: Scenario[] = [
  {
    id: 'slow-api',
    q: t(
      'Một API trên production bỗng chậm từ 200 ms lên 5 giây. Bạn làm gì?',
      'A production API suddenly goes from 200 ms to 5 seconds. What do you do?',
    ),
    points: [
      t('Xác định phạm vi: một API hay tất cả, từ khi nào, có vừa deploy không', 'Scope it: one API or all, since when, any recent deploy'),
      t('Giảm ảnh hưởng trước, ví dụ rollback, rồi mới tìm nguyên nhân gốc', 'Limit the impact first, for example by rolling back, then find the root cause'),
      t('Xem metric và trace để biết thời gian mất ở đâu', 'Use metrics and traces to see where time goes'),
      t('Kiểm tra database: câu chậm, thiếu index, N+1, khóa', 'Check the database: slow queries, missing index, N+1, locks'),
      t('Kiểm tra connection pool, thread pool và GC', 'Check connection pool, thread pool and GC'),
    ],
    followUp: {
      q: t('CPU thấp nhưng request vẫn chậm, bạn nghi điều gì?', 'CPU is low but requests are slow. What do you suspect?'),
      a: t(
        'Thread đang chờ: connection pool cạn, khóa database, hoặc dịch vụ bên ngoài không có timeout. Một thread dump sẽ cho thấy chúng chờ ở đâu.',
        'Threads are waiting: an exhausted connection pool, a database lock, or an external service with no timeout. A thread dump shows where.',
      ),
    },
    related: ['n-plus-one', 'concurrency', 'jvm-memory'],
  },
  {
    id: 'double-payment',
    q: t(
      'Người dùng bấm thanh toán hai lần liên tiếp. Làm sao để chỉ trừ tiền một lần?',
      'A user clicks Pay twice in a row. How do you make sure they are charged once?',
    ),
    points: [
      t('Client gửi một idempotency key cho mỗi lần thanh toán', 'The client sends an idempotency key per payment'),
      t('Unique constraint trong database chặn bản ghi thứ hai', 'A unique constraint in the database blocks the second record'),
      t('Request trùng trả lại kết quả của lần đầu', 'A duplicate request returns the first result'),
      t('Khóa nút ở giao diện chỉ là lớp phụ, không đủ', 'Disabling the button helps but is not enough'),
      t('Gọi cổng thanh toán ngoài transaction và lưu trạng thái chờ', 'Call the gateway outside the transaction and store a pending state'),
    ],
    followUp: {
      q: t('Cổng thanh toán timeout, bạn không biết đã trừ tiền hay chưa. Xử lý sao?', 'The gateway times out and you cannot tell whether it charged. Now what?'),
      a: t(
        'Giữ trạng thái chờ, truy vấn lại cổng bằng cùng key hoặc nhận webhook, và có job đối soát. Không tự thử lại bằng key mới.',
        'Keep it pending, query the gateway with the same key or wait for its webhook, and run a reconciliation job. Never retry with a new key.',
      ),
    },
    related: ['transactional', 'rest-errors'],
  },
  {
    id: 'last-item',
    q: t(
      'Hai khách cùng mua sản phẩm cuối cùng trong kho ở cùng một thời điểm. Bạn xử lý thế nào?',
      'Two customers buy the last item in stock at the same moment. How do you handle it?',
    ),
    points: [
      t('Nhận ra race condition khi đọc rồi mới ghi', 'Spots the race condition in read-then-write'),
      t('`synchronized` không đủ khi chạy nhiều instance', '`synchronized` is not enough with several instances'),
      t('Optimistic locking với `@Version`', 'Optimistic locking with `@Version`'),
      t('Hoặc `UPDATE ... SET qty = qty - 1 WHERE qty > 0`', 'Or `UPDATE ... SET qty = qty - 1 WHERE qty > 0`'),
      t('Báo rõ cho người mua không thành công', 'Tells the losing buyer clearly'),
    ],
    followUp: {
      q: t('Khi nào chọn pessimistic thay vì optimistic locking?', 'When would you choose pessimistic over optimistic locking?'),
      a: t(
        'Khi xung đột xảy ra thường xuyên, vì lúc đó optimistic phải thử lại liên tục. Đổi lại, khóa giữ lâu làm giảm khả năng chịu tải.',
        'When conflicts are frequent, since optimistic locking would retry constantly. The cost is that held locks reduce throughput.',
      ),
    },
    related: ['concurrency', 'transactional'],
  },
]

/** Four weeks, Monday to Friday. Saturday is a mock interview on `mock`. */
export const roadmap: { title: L; goal: L; days: string[][]; mock: BranchId[] | 'full' }[] = [
  {
    title: t('Nền móng', 'Foundations'),
    goal: t('Giải thích được điều xảy ra bên trong JVM và HashMap.', 'You can explain what happens inside the JVM and a HashMap.'),
    days: [['jvm-memory'], ['hashmap'], ['concurrency'], ['streams', 'exceptions'], ['four-pillars', 'abstract-vs-interface']],
    mock: ['core', 'oop'],
  },
  {
    title: t('Thiết kế class', 'Class design'),
    goal: t('Nhìn một class và nói được nó vi phạm nguyên tắc nào.', 'You can look at a class and name the principle it breaks.'),
    days: [['composition', 'overload-override'], ['srp', 'ocp'], ['lsp', 'isp'], ['dip'], ['singleton', 'strategy']],
    mock: ['oop', 'solid'],
  },
  {
    title: t('Từ pattern tới Spring', 'From patterns to Spring'),
    goal: t('Nối được Proxy với AOP, và nguyên tắc D với IoC.', 'You can connect Proxy to AOP, and the D to IoC.'),
    days: [['proxy'], ['observer'], ['ioc-di'], ['bean-lifecycle'], ['aop']],
    mock: ['patterns', 'spring'],
  },
  {
    title: t('Ứng dụng thật', 'Real applications'),
    goal: t('Trả lời được câu hỏi tình huống về transaction, JPA và bảo mật.', 'You can handle scenarios on transactions, JPA and security.'),
    days: [['transactional'], ['auto-configuration'], ['n-plus-one'], ['rest-errors'], ['security-jwt']],
    mock: 'full',
  },
]

export const studyOrder = roadmap.flatMap((week) => week.days.flat())
