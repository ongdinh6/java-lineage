import { t, type Article } from './types'

export const spring: Article[] = [
  {
    id: 'ioc-di',
    branch: 'spring',
    weight: 'must',
    title: t('IoC container và dependency injection', 'The IoC container and dependency injection'),
    summary: t(
      'Ai tạo object, ai nối chúng lại, và vì sao nên inject qua constructor.',
      'Who creates objects, who wires them, and why constructor injection is the default choice.',
    ),
    sections: [
      {
        h: t('Container làm gì', 'What the container does'),
        p: t(
          '`ApplicationContext` đọc cấu hình (`@Component`, `@Bean`), dựng danh sách định nghĩa bean, rồi tạo và nối chúng theo đúng thứ tự phụ thuộc. Bạn mô tả cần gì, container lo việc tạo.',
          '`ApplicationContext` reads configuration (`@Component`, `@Bean`), builds a list of bean definitions, then creates and wires them in dependency order. You describe what you need and the container creates it.',
        ),
      },
      {
        h: t('Vì sao chọn constructor', 'Why the constructor'),
        p: t(
          'Field có thể là `final`, object không bao giờ tồn tại ở trạng thái thiếu phụ thuộc, và test chỉ cần `new`. Constructor dài mười tham số cũng là lời nhắc rằng class đang ôm quá nhiều việc. Nếu chỉ có một constructor thì không cần `@Autowired`.',
          'Fields can be `final`, the object never exists with missing dependencies, and a test only needs `new`. A ten-parameter constructor is also a reminder that the class does too much. With a single constructor, `@Autowired` is not needed.',
        ),
      },
    ],
    code: `@Service
class OrderService {
    private final OrderRepository orders;
    private final PaymentClient payments;

    OrderService(OrderRepository orders, PaymentClient payments) {
        this.orders = orders;
        this.payments = payments;
    }
}`,
    trap: t(
      'Khi có hai bean cùng kiểu, Spring báo `NoUniqueBeanDefinitionException`. Chuẩn bị sẵn câu trả lời: `@Primary`, `@Qualifier`, hoặc inject cả `List`.',
      'With two beans of one type, Spring throws `NoUniqueBeanDefinitionException`. Have the answer ready: `@Primary`, `@Qualifier`, or inject the whole `List`.',
    ),
    question: {
      q: t('Có những cách inject nào trong Spring? Bạn dùng cách nào và vì sao?', 'What kinds of injection does Spring offer? Which do you use and why?'),
      points: [
        t('Constructor, setter và field', 'Constructor, setter and field'),
        t('Constructor cho phép `final` và bảo đảm đủ phụ thuộc', 'Constructor allows `final` and guarantees complete dependencies'),
        t('Dễ viết unit test mà không cần Spring', 'Easy to unit test without Spring'),
        t('Setter chỉ hợp với phụ thuộc tùy chọn', 'Setter fits only optional dependencies'),
      ],
      followUp: {
        q: t('Circular dependency là gì và xử lý ra sao?', 'What is a circular dependency and how do you deal with it?'),
        a: t(
          'A cần B và B cần A. Với constructor, Spring không khởi động được. Cách đúng là tách phần chung ra class thứ ba hoặc dùng sự kiện. `@Lazy` chỉ là giải pháp tạm.',
          'A needs B and B needs A. With constructors, Spring fails to start. The right fix is to extract the shared part into a third class or use events. `@Lazy` is only a stopgap.',
        ),
      },
    },
  },
  {
    id: 'bean-lifecycle',
    branch: 'spring',
    weight: 'must',
    title: t('Vòng đời và scope của bean', 'Bean lifecycle and scopes'),
    summary: t(
      'Từ lúc được tạo tới lúc bị hủy, và điều gì xảy ra khi trộn scope.',
      'From creation to destruction, and what happens when you mix scopes.',
    ),
    sections: [
      {
        h: t('Các bước trong vòng đời', 'Lifecycle steps'),
        p: t(
          'Tạo object, inject phụ thuộc, gọi các method `Aware`, `BeanPostProcessor` trước khởi tạo, `@PostConstruct`, `BeanPostProcessor` sau khởi tạo, sẵn sàng dùng, rồi `@PreDestroy` khi container đóng. Proxy của AOP thường được tạo ở bước sau khởi tạo.',
          'Instantiate, inject dependencies, call `Aware` methods, `BeanPostProcessor` before init, `@PostConstruct`, `BeanPostProcessor` after init, ready for use, then `@PreDestroy` when the container closes. AOP proxies are normally created in the after-init step.',
        ),
      },
      {
        h: t('Scope', 'Scopes'),
        p: t(
          '`singleton` là mặc định: một object mỗi container. `prototype` tạo mới mỗi lần được yêu cầu, và container không gọi `@PreDestroy` cho nó. Ứng dụng web có thêm `request`, `session` và `application`.',
          '`singleton` is the default: one object per container. `prototype` creates a new one on each request to the container, which never calls `@PreDestroy` on it. Web applications add `request`, `session` and `application`.',
        ),
      },
    ],
    code: `@Component
class PriceFeed {
    @PostConstruct void connect() { /* dependencies are ready here */ }
    @PreDestroy   void disconnect() { /* graceful shutdown */ }
}

@Service
class Checkout {
    private final ObjectProvider<Basket> baskets;       // Basket is prototype
    Checkout(ObjectProvider<Basket> baskets) { this.baskets = baskets; }
    Basket open() { return baskets.getObject(); }       // new one each time
}`,
    trap: t(
      'Inject bean `prototype` vào bean `singleton` chỉ xảy ra một lần, nên bạn luôn dùng lại đúng một object. Cần `ObjectProvider` hoặc scoped proxy.',
      'Injecting a `prototype` bean into a `singleton` happens once, so you keep reusing the same object. Use `ObjectProvider` or a scoped proxy.',
    ),
    question: {
      q: t('Trình bày vòng đời của một Spring bean.', 'Walk me through the lifecycle of a Spring bean.'),
      points: [
        t('Tạo object rồi inject phụ thuộc', 'Instantiation, then dependency injection'),
        t('`BeanPostProcessor` trước và sau khởi tạo', '`BeanPostProcessor` before and after initialisation'),
        t('`@PostConstruct` chạy khi phụ thuộc đã sẵn sàng', '`@PostConstruct` runs once dependencies are ready'),
        t('`@PreDestroy` khi container đóng', '`@PreDestroy` when the container closes'),
        t('Proxy được tạo ở bước sau khởi tạo', 'Proxies are created after initialisation'),
      ],
      followUp: {
        q: t('Vì sao không gọi method có @Transactional trong @PostConstruct?', 'Why not call a @Transactional method from @PostConstruct?'),
        a: t(
          'Lúc đó proxy của chính bean chưa có, nên transaction không được mở. Hãy lắng nghe `ApplicationReadyEvent`.',
          'The bean\'s own proxy does not exist yet, so no transaction opens. Listen for `ApplicationReadyEvent` instead.',
        ),
      },
    },
  },
  {
    id: 'aop',
    branch: 'spring',
    weight: 'often',
    title: t('AOP: gom những việc lặp lại ở mọi nơi', 'AOP: gathering what repeats everywhere'),
    summary: t(
      'Log, đo thời gian, kiểm tra quyền: viết một lần, áp dụng theo quy tắc.',
      'Logging, timing, permission checks: write once, apply by rule.',
    ),
    sections: [
      {
        h: t('Từ vựng cần thuộc', 'Vocabulary to know'),
        p: t(
          'Aspect là module chứa việc chung. Advice là đoạn code chạy: `@Before`, `@AfterReturning`, `@AfterThrowing`, `@After`, `@Around`. Join point là chỗ có thể chen vào, trong Spring AOP luôn là lời gọi method. Pointcut là biểu thức chọn những join point nào.',
          'An aspect is the module holding the shared concern. Advice is the code that runs: `@Before`, `@AfterReturning`, `@AfterThrowing`, `@After`, `@Around`. A join point is a place you can hook into, always a method call in Spring AOP. A pointcut is the expression that selects join points.',
        ),
      },
      {
        h: t('Spring AOP và AspectJ', 'Spring AOP and AspectJ'),
        p: t(
          'Spring AOP dùng proxy lúc chạy nên chỉ chặn được lời gọi vào bean từ bên ngoài. AspectJ dệt trực tiếp vào bytecode, chặn được cả constructor, field và lời gọi nội bộ, đổi lại cấu hình build phức tạp hơn.',
          'Spring AOP uses runtime proxies, so it only intercepts calls entering a bean from outside. AspectJ weaves into bytecode and can intercept constructors, fields and internal calls, at the cost of a more complex build.',
        ),
      },
    ],
    code: `@Aspect @Component
class TimingAspect {
    @Around("@annotation(com.acme.Timed)")
    Object time(ProceedingJoinPoint call) throws Throwable {
        long start = System.nanoTime();
        try { return call.proceed(); }
        finally { log.info("{} took {} ms", call.getSignature(),
                           (System.nanoTime() - start) / 1_000_000); }
    }
}`,
    trap: t(
      'Đặt logic nghiệp vụ vào aspect khiến người đọc code không thấy nó ở đâu cả. AOP chỉ nên chứa việc kỹ thuật dùng chung.',
      'Business logic inside an aspect is invisible to people reading the code. Keep AOP for shared technical concerns.',
    ),
    question: {
      q: t('AOP là gì? Bạn đã dùng nó vào việc gì?', 'What is AOP and what have you used it for?'),
      points: [
        t('Tách mối quan tâm cắt ngang khỏi nghiệp vụ', 'Separates cross-cutting concerns from business logic'),
        t('Giải thích được aspect, advice, pointcut', 'Explains aspect, advice and pointcut'),
        t('Spring AOP hoạt động bằng proxy', 'Spring AOP works through proxies'),
        t('Ví dụ thật: log, đo thời gian, audit, transaction', 'Real examples: logging, timing, audit, transactions'),
      ],
      followUp: {
        q: t('Nhiều aspect cùng áp vào một method thì thứ tự thế nào?', 'In what order do several aspects run on one method?'),
        a: t(
          'Dùng `@Order`. Số nhỏ hơn nằm ngoài cùng: chạy trước khi vào và chạy sau khi ra. Không khai báo thì thứ tự không được bảo đảm.',
          'Use `@Order`. The lower number is outermost: first in, last out. Without it, the order is undefined.',
        ),
      },
    },
  },
  {
    id: 'transactional',
    branch: 'spring',
    weight: 'must',
    title: t('@Transactional và những lần nó không chạy', '@Transactional and the times it does nothing'),
    summary: t(
      'Propagation, rollback và bẫy tự gọi chính mình. Chủ đề phân loại Middle khá rõ.',
      'Propagation, rollback and the self-invocation trap. A topic that separates levels well.',
    ),
    sections: [
      {
        h: t('Cơ chế', 'The mechanism'),
        p: t(
          'Proxy mở transaction trước khi gọi method, commit khi trả về bình thường, rollback khi có `RuntimeException` hoặc `Error`. Vì dựa vào proxy, gọi `this.save()` trong cùng class không đi qua proxy và annotation bị bỏ qua mà không có cảnh báo nào.',
          'The proxy opens a transaction before the method, commits on normal return, and rolls back on a `RuntimeException` or `Error`. Because it relies on a proxy, calling `this.save()` inside the same class bypasses it, and the annotation is ignored without any warning.',
        ),
      },
      {
        h: t('Propagation và isolation', 'Propagation and isolation'),
        p: t(
          '`REQUIRED` (mặc định) tham gia transaction đang có hoặc mở mới. `REQUIRES_NEW` tạm dừng cái hiện tại và mở một cái độc lập, hợp với ghi audit log, nhưng tốn thêm một connection. Isolation quyết định bạn thấy gì từ transaction khác: dirty read, non-repeatable read, phantom read.',
          '`REQUIRED` (the default) joins the current transaction or opens one. `REQUIRES_NEW` suspends the current one and opens an independent one, good for audit logs but costing an extra connection. Isolation decides what you see from other transactions: dirty, non-repeatable and phantom reads.',
        ),
      },
    ],
    code: `@Service
class ImportService {
    public void importAll(List<Row> rows) {
        rows.forEach(this::importOne);      // no proxy, so no transaction
    }

    @Transactional
    public void importOne(Row row) { /* ... */ }
}`,
    trap: t(
      'Bắt `RuntimeException` bên trong method rồi không ném lại thì proxy không biết có lỗi và vẫn commit. Lỗi này rất hay gặp khi đi làm.',
      'Catch a `RuntimeException` inside the method without rethrowing and the proxy sees no error, so it commits. This happens often in real projects.',
    ),
    question: {
      q: t('Nêu các trường hợp @Transactional không hoạt động như mong đợi.', 'Name the cases where @Transactional does not behave as expected.'),
      points: [
        t('Gọi nội bộ trong cùng class, không qua proxy', 'Internal calls in the same class skip the proxy'),
        t('Method `private` hoặc `final`', '`private` or `final` methods'),
        t('Object tự tạo bằng `new`, không phải bean', 'Objects created with `new` instead of beans'),
        t('Exception bị bắt và nuốt mất bên trong', 'The exception is caught and swallowed inside'),
        t('Checked exception mặc định không gây rollback', 'Checked exceptions do not roll back by default'),
      ],
      followUp: {
        q: t('Vì sao không nên gọi API bên ngoài trong một transaction?', 'Why avoid calling an external API inside a transaction?'),
        a: t(
          'Connection và khóa bị giữ suốt thời gian chờ mạng, dễ cạn pool. Ngoài ra lời gọi HTTP không rollback được.',
          'The connection and locks are held while waiting on the network, which drains the pool. The HTTP call also cannot be rolled back.',
        ),
      },
    },
  },
]
