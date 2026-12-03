import { t, type Article } from './types'

export const core: Article[] = [
  {
    id: 'jvm-memory',
    branch: 'core',
    weight: 'must',
    title: t('Bộ nhớ JVM và Garbage Collection', 'JVM memory and garbage collection'),
    summary: t(
      'Object nằm ở đâu, sống bao lâu, và vì sao ứng dụng Java vẫn rò rỉ bộ nhớ dù có GC.',
      'Where objects live, how long they live, and why Java applications still leak memory despite the GC.',
    ),
    sections: [
      {
        h: t('Heap, stack và metaspace', 'Heap, stack and metaspace'),
        p: t(
          'Mỗi thread có một stack riêng chứa các frame của method: biến cục bộ và tham chiếu. Object nằm trên heap, dùng chung cho mọi thread. Metaspace chứa thông tin của class và nằm ở bộ nhớ native, ngoài heap. Vì vậy đệ quy quá sâu gây `StackOverflowError`, còn giữ quá nhiều object gây `OutOfMemoryError: Java heap space`.',
          'Each thread has its own stack of method frames holding local variables and references. Objects live on the heap, shared by all threads. Metaspace holds class metadata in native memory, outside the heap. That is why runaway recursion gives you `StackOverflowError`, while holding on to too many objects gives you `OutOfMemoryError: Java heap space`.',
        ),
      },
      {
        h: t('GC quyết định dọn gì', 'How the GC decides what to clear'),
        p: t(
          'GC không đếm tham chiếu. Nó đi từ các GC root (biến trên stack, biến static, thread đang chạy) và giữ lại mọi object còn tới được. Đa số object chết trẻ, nên G1 chia heap thành các region young và old, dọn young thường xuyên và nhanh. ZGC chấp nhận giảm một phần throughput để giữ thời gian dừng rất ngắn.',
          'The GC does not count references. It walks from GC roots (stack variables, static fields, running threads) and keeps every object it can reach. Most objects die young, so G1 splits the heap into young and old regions and collects the young ones often and quickly. ZGC trades some throughput for very short pauses.',
        ),
      },
    ],
    code: `class ReportCache {
    // Reachable from a static field, so nothing here is ever collected.
    private static final Map<Long, byte[]> CACHE = new HashMap<>();

    byte[] get(long id) {
        return CACHE.computeIfAbsent(id, this::render); // grows forever
    }
}`,
    trap: t(
      'Nói "Java có GC nên không bị memory leak" là mất điểm ngay. Static collection, `ThreadLocal` không `remove()` và listener không hủy đăng ký là ba nguồn rò rỉ phổ biến.',
      'Saying "Java has a GC, so it cannot leak memory" costs you points immediately. Static collections, a `ThreadLocal` without `remove()`, and listeners that are never unregistered are three common sources.',
    ),
    question: {
      q: t(
        'Ứng dụng của bạn bị OutOfMemoryError sau vài ngày chạy. Bạn điều tra thế nào?',
        'Your application hits an OutOfMemoryError after a few days of running. How do you investigate?',
      ),
      points: [
        t('Đọc thông báo lỗi để biết vùng nào đầy: heap, metaspace hay native thread', 'Read the error message to see which area is full: heap, metaspace or native threads'),
        t('Lấy heap dump bằng `-XX:+HeapDumpOnOutOfMemoryError` hoặc `jcmd`', 'Capture a heap dump with `-XX:+HeapDumpOnOutOfMemoryError` or `jcmd`'),
        t('Mở bằng Eclipse MAT, xem dominator tree và đường tới GC root', 'Open it in Eclipse MAT and follow the dominator tree to the GC root'),
        t('Phân biệt leak (heap sau GC tăng dần) với heap cấp quá nhỏ', 'Tell a leak (heap after GC keeps climbing) apart from a heap that is simply too small'),
      ],
      followUp: {
        q: t('Vì sao ThreadLocal dễ gây leak trong web server?', 'Why does ThreadLocal leak so easily in a web server?'),
        a: t(
          'Thread trong pool không chết sau mỗi request, nên giá trị gắn với thread vẫn còn tới được. Hãy gọi `remove()` trong `finally`.',
          'Pool threads do not die after each request, so the value attached to the thread stays reachable. Call `remove()` in a `finally` block.',
        ),
      },
    },
  },
  {
    id: 'hashmap',
    branch: 'core',
    weight: 'must',
    title: t('HashMap hoạt động bên trong thế nào', 'How HashMap works inside'),
    summary: t(
      'Câu hỏi rất thường gặp: hash, bucket, va chạm, và hợp đồng equals/hashCode.',
      'A perennial question: hashing, buckets, collisions, and the equals/hashCode contract.',
    ),
    sections: [
      {
        h: t('Từ key tới bucket', 'From key to bucket'),
        p: t(
          '`HashMap` giữ một mảng bucket, mặc định 16 ô. Nó trộn bit cao của `hashCode()` xuống bit thấp, rồi lấy `(n - 1) & hash` làm chỉ số. Khi hai key rơi vào cùng ô, chúng nối thành danh sách liên kết. Từ Java 8, danh sách vượt 8 phần tử được chuyển thành cây đỏ đen nếu mảng có ít nhất 64 ô, nên trường hợp xấu giảm từ O(n) còn O(log n).',
          '`HashMap` keeps an array of buckets, 16 by default. It mixes the high bits of `hashCode()` into the low bits, then uses `(n - 1) & hash` as the index. When two keys land in the same bucket they form a linked list. Since Java 8, a list longer than 8 becomes a red-black tree if the table has at least 64 buckets, taking the worst case from O(n) to O(log n).',
        ),
      },
      {
        h: t('Hợp đồng equals và hashCode', 'The equals and hashCode contract'),
        p: t(
          'Hai object bằng nhau theo `equals` phải có cùng `hashCode`. Chiều ngược lại không bắt buộc. Nếu chỉ override `equals`, bạn có thể `put` một key rồi không `get` lại được vì nó được tìm ở bucket khác. Khi số phần tử vượt capacity × 0.75, mảng tăng gấp đôi và các phần tử được phân bố lại.',
          'Two objects that are equal by `equals` must share a `hashCode`. The reverse is not required. Override only `equals` and you can `put` a key and then fail to `get` it, because the lookup goes to another bucket. Once the size passes capacity × 0.75, the table doubles and entries are redistributed.',
        ),
      },
    ],
    code: `record Sku(String code, String region) {}   // equals + hashCode generated

Map<Sku, Integer> stock = new HashMap<>();
stock.put(new Sku("A-100", "HN"), 12);
stock.get(new Sku("A-100", "HN"));          // 12: equal key, same bucket`,
    trap: t(
      'Đừng dùng object thay đổi được làm key. Sửa một trường tham gia vào `hashCode` sau khi `put` là mất dấu phần tử đó.',
      'Never use a mutable object as a key. Change a field that feeds `hashCode` after the `put` and the entry is lost.',
    ),
    question: {
      q: t('Điều gì xảy ra khi bạn gọi map.put(key, value) trên HashMap?', 'What happens when you call map.put(key, value) on a HashMap?'),
      points: [
        t('Tính hash của key rồi suy ra chỉ số bucket', 'Computes the key hash and derives the bucket index'),
        t('Bucket trống thì thêm; có phần tử thì so `hash` và `equals`', 'Inserts if the bucket is empty, otherwise compares `hash` and `equals`'),
        t('Key trùng thì ghi đè value và trả về value cũ', 'Replaces the value on an equal key and returns the old one'),
        t('Va chạm thì nối danh sách, quá 8 phần tử có thể thành cây', 'On collision it extends the list, which may become a tree past 8 entries'),
        t('Vượt load factor 0.75 thì resize gấp đôi', 'Doubles the table once the 0.75 load factor is exceeded'),
      ],
      followUp: {
        q: t('ConcurrentHashMap khác gì Collections.synchronizedMap?', 'How does ConcurrentHashMap differ from Collections.synchronizedMap?'),
        a: t(
          '`synchronizedMap` khóa cả map cho mọi thao tác. `ConcurrentHashMap` dùng CAS và chỉ khóa từng bucket khi ghi, còn đọc thì gần như không khóa.',
          '`synchronizedMap` locks the whole map for every call. `ConcurrentHashMap` uses CAS and locks single buckets on writes, while reads are essentially lock free.',
        ),
      },
    },
  },
  {
    id: 'concurrency',
    branch: 'core',
    weight: 'must',
    title: t('Đa luồng: synchronized, volatile và thread pool', 'Concurrency: synchronized, volatile and thread pools'),
    summary: t(
      'Phân biệt tính nguyên tử và tính nhìn thấy, rồi chọn đúng công cụ thay vì khóa mọi thứ.',
      'Separate atomicity from visibility, then pick the right tool instead of locking everything.',
    ),
    sections: [
      {
        h: t('Hai vấn đề khác nhau', 'Two different problems'),
        p: t(
          '`volatile` bảo đảm mọi thread nhìn thấy giá trị mới nhất, nhưng không làm `count++` trở nên an toàn vì đó là ba bước đọc, cộng, ghi. `synchronized` giải quyết cả hai: chỉ một thread vào vùng găng, và thay đổi được thấy bởi thread vào sau. Với một bộ đếm đơn giản, `AtomicInteger` gọn hơn cả hai.',
          '`volatile` guarantees every thread sees the latest value, but it does not make `count++` safe, because that is a read, an add and a write. `synchronized` solves both: one thread at a time in the critical section, with its changes visible to the next one in. For a simple counter, `AtomicInteger` beats either.',
        ),
      },
      {
        h: t('Thread pool và virtual thread', 'Thread pools and virtual threads'),
        p: t(
          'Platform thread tốn kém nên ta tái sử dụng qua `ExecutorService`. Việc nặng CPU nên dùng pool xấp xỉ số core. Với việc chủ yếu chờ I/O, virtual thread (chính thức từ Java 21) cho phép mở một thread mỗi tác vụ, vì khi chặn nó nhả platform thread ra cho việc khác.',
          'Platform threads are expensive, so we reuse them through an `ExecutorService`. CPU-bound work wants a pool close to the core count. For work that mostly waits on I/O, virtual threads (final since Java 21) let you run one thread per task, because a blocked virtual thread releases its platform thread.',
        ),
      },
    ],
    code: `try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    Future<User> user = pool.submit(() -> userClient.find(id));
    Future<List<Order>> orders = pool.submit(() -> orderClient.findBy(id));
    return new Profile(user.get(), orders.get());   // both calls run in parallel
}`,
    trap: t(
      '`Executors.newFixedThreadPool` có hàng đợi không giới hạn. Khi tải tăng đột biến, task dồn lại cho tới khi hết bộ nhớ. Trên production hãy tự cấu hình `ThreadPoolExecutor` với hàng đợi có giới hạn.',
      '`Executors.newFixedThreadPool` uses an unbounded queue. Under a traffic spike, tasks pile up until memory runs out. In production, configure a `ThreadPoolExecutor` with a bounded queue.',
    ),
    question: {
      q: t('volatile và synchronized khác nhau thế nào? Khi nào dùng cái nào?', 'How do volatile and synchronized differ, and when do you use each?'),
      points: [
        t('`volatile` bảo đảm visibility và thứ tự, không bảo đảm atomicity cho thao tác ghép', '`volatile` gives visibility and ordering, not atomicity for compound actions'),
        t('`synchronized` bảo đảm cả loại trừ lẫn nhau và visibility', '`synchronized` gives both mutual exclusion and visibility'),
        t('`volatile` hợp với cờ dừng do một thread ghi', '`volatile` suits a stop flag written by one thread'),
        t('Bộ đếm nên dùng `AtomicInteger` hoặc `LongAdder`', 'Counters should use `AtomicInteger` or `LongAdder`'),
      ],
      followUp: {
        q: t('Deadlock xảy ra khi nào và phòng tránh ra sao?', 'When does a deadlock happen and how do you prevent it?'),
        a: t(
          'Khi các thread giữ khóa của mình và chờ khóa của nhau thành vòng. Cách phòng: luôn lấy khóa theo một thứ tự cố định, hoặc dùng `tryLock` có thời hạn. Dùng `jstack` để phát hiện.',
          'When threads each hold a lock and wait for one another in a cycle. Prevent it by always acquiring locks in a fixed order, or by using `tryLock` with a timeout. `jstack` will reveal it.',
        ),
      },
    },
  },
  {
    id: 'streams',
    branch: 'core',
    weight: 'often',
    title: t('Stream API và Optional', 'Stream API and Optional'),
    summary: t(
      'Xử lý dữ liệu theo kiểu khai báo, hiểu tính lười và dùng Optional đúng chỗ.',
      'Process data declaratively, understand laziness, and use Optional where it belongs.',
    ),
    sections: [
      {
        h: t('Lười cho tới thao tác cuối', 'Lazy until the terminal operation'),
        p: t(
          '`filter` và `map` là thao tác trung gian: chúng chỉ mô tả công việc. Không có gì chạy cho tới khi gặp thao tác kết thúc như `toList` hay `findFirst`. Với các thao tác này, từng phần tử đi hết chuỗi trước khi phần tử sau bắt đầu, nhờ đó `findFirst` có thể dừng sớm. Một stream chỉ dùng được một lần.',
          '`filter` and `map` are intermediate operations: they only describe work. Nothing runs until a terminal operation such as `toList` or `findFirst`. With these operations, each element travels the whole chain before the next starts, which is how `findFirst` can stop early. A stream can be consumed only once.',
        ),
      },
      {
        h: t('Optional là kiểu trả về', 'Optional is a return type'),
        p: t(
          '`Optional` nói rõ với người gọi rằng kết quả có thể vắng mặt. Dùng nó cho giá trị trả về, không dùng cho field hay tham số. `orElse` luôn tính giá trị thay thế kể cả khi không cần, còn `orElseGet` chỉ tính khi vắng mặt.',
          '`Optional` tells the caller that a result may be absent. Use it for return values, not for fields or parameters. `orElse` always evaluates its fallback even when it is not needed, while `orElseGet` evaluates it only when the value is absent.',
        ),
      },
    ],
    code: `Map<Category, BigDecimal> revenue = orders.stream()
    .filter(Order::isPaid)
    .collect(Collectors.groupingBy(
        Order::category,
        Collectors.reducing(BigDecimal.ZERO, Order::total, BigDecimal::add)));`,
    trap: t(
      '`parallelStream()` không tự động nhanh hơn. Nó dùng chung common pool của cả JVM, nên một lời gọi I/O chặn bên trong có thể làm chậm những phần không liên quan.',
      '`parallelStream()` is not automatically faster. It shares the JVM-wide common pool, so one blocking I/O call inside it can slow down unrelated code.',
    ),
    question: {
      q: t('map và flatMap khác nhau thế nào? Cho một ví dụ thực tế.', 'What is the difference between map and flatMap? Give a real example.'),
      points: [
        t('`map` biến mỗi phần tử thành đúng một phần tử', '`map` turns each element into exactly one element'),
        t('`flatMap` biến mỗi phần tử thành một stream rồi làm phẳng', '`flatMap` turns each element into a stream and flattens the result'),
        t('Ví dụ: từ danh sách đơn hàng lấy ra tất cả sản phẩm', 'Example: from a list of orders, get every line item'),
        t('Cả hai đều lười, chỉ chạy khi có thao tác kết thúc', 'Both are lazy and run only on a terminal operation'),
      ],
      followUp: {
        q: t('Optional.flatMap dùng để làm gì?', 'What is Optional.flatMap for?'),
        a: t(
          'Nối các bước mà mỗi bước đều trả về `Optional`, tránh tạo ra `Optional<Optional<T>>`.',
          'Chaining steps that each return an `Optional`, so you avoid an `Optional<Optional<T>>`.',
        ),
      },
    },
  },
  {
    id: 'exceptions',
    branch: 'core',
    weight: 'often',
    title: t('Exception: checked, unchecked và cách dọn dẹp', 'Exceptions: checked, unchecked and cleaning up'),
    summary: t(
      'Chọn loại exception theo việc người gọi có thể làm gì với nó.',
      'Choose the exception type by asking what the caller can do about it.',
    ),
    sections: [
      {
        h: t('Hai nhánh của Throwable', 'Two sides of Throwable'),
        p: t(
          '`Error` là sự cố của JVM, thường không bắt. `Exception` là checked: trình biên dịch buộc bạn xử lý hoặc khai báo. Riêng `RuntimeException` và con của nó là unchecked. Dùng checked khi người gọi có cách phục hồi hợp lý. Dùng unchecked cho lỗi lập trình hoặc lỗi chỉ có thể báo lên tầng trên.',
          '`Error` signals JVM trouble and is usually not caught. `Exception` is checked: the compiler makes you handle or declare it. `RuntimeException` and its children are unchecked. Use checked when the caller has a sensible way to recover. Use unchecked for programming errors or failures that can only be reported upward.',
        ),
      },
      {
        h: t('try-with-resources', 'try-with-resources'),
        p: t(
          'Mọi thứ implement `AutoCloseable` nên được mở trong `try (...)`. Tài nguyên đóng theo thứ tự ngược với lúc mở, kể cả khi có lỗi. Nếu `close()` cũng ném lỗi, lỗi đó được gắn vào lỗi gốc dưới dạng suppressed, không che mất nguyên nhân thật.',
          'Anything that implements `AutoCloseable` belongs in `try (...)`. Resources close in the reverse order of opening, even on failure. If `close()` throws too, that error is attached to the original as suppressed instead of hiding the real cause.',
        ),
      },
    ],
    code: `try (var in = Files.newBufferedReader(path)) {
    return parser.parse(in);
} catch (IOException e) {
    // Keep the cause, add the context.
    throw new ImportFailedException("Cannot read " + path, e);
}`,
    trap: t(
      'Bắt exception rồi chỉ log và đi tiếp khiến hệ thống chạy với dữ liệu sai. Hoặc xử lý thật sự, hoặc ném lại kèm nguyên nhân gốc.',
      'Catching an exception, logging it and carrying on leaves the system running on bad data. Either truly handle it or rethrow it with the original cause.',
    ),
    question: {
      q: t('Khi nào bạn tạo checked exception, khi nào tạo unchecked?', 'When do you create a checked exception and when an unchecked one?'),
      points: [
        t('Checked khi người gọi có thể phục hồi một cách hợp lý', 'Checked when the caller can reasonably recover'),
        t('Unchecked cho lỗi lập trình và vi phạm tiền điều kiện', 'Unchecked for programming errors and broken preconditions'),
        t('Ứng dụng Spring thường dùng unchecked và xử lý tập trung', 'Spring applications usually go unchecked and handle errors centrally'),
        t('Giữ nguyên nhân gốc khi bọc exception', 'Preserve the cause when wrapping'),
      ],
      followUp: {
        q: t('Spring rollback transaction với loại exception nào theo mặc định?', 'Which exceptions make Spring roll back a transaction by default?'),
        a: t(
          '`RuntimeException` và `Error`. Checked exception vẫn commit, trừ khi khai báo `rollbackFor`.',
          '`RuntimeException` and `Error`. A checked exception still commits unless you declare `rollbackFor`.',
        ),
      },
    },
  },
]
