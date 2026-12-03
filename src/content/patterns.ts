import { t, type Article } from './types'

export const patterns: Article[] = [
  {
    id: 'singleton',
    branch: 'patterns',
    weight: 'must',
    title: t('Singleton và cách viết an toàn đa luồng', 'Singleton, written safely for threads'),
    summary: t(
      'Pattern dễ thuộc nhưng rất dễ viết sai trên bảng trắng.',
      'Easy to remember, and easy to get wrong on a whiteboard.',
    ),
    sections: [
      {
        h: t('Ba cách nên biết', 'Three versions worth knowing'),
        p: t(
          '`enum` là cách ngắn nhất, an toàn với đa luồng, serialization và reflection. Holder class cho khởi tạo lười nhờ cơ chế nạp class của JVM. Double-checked locking cũng đúng, nhưng bắt buộc field phải là `volatile`, nếu không thread khác có thể thấy object chưa khởi tạo xong.',
          '`enum` is the shortest, and is safe against threads, serialization and reflection. A holder class gives lazy creation through JVM class loading. Double-checked locking also works, but the field must be `volatile`, or another thread may see a half-built object.',
        ),
      },
      {
        h: t('Khác với singleton của Spring', 'Not the same as a Spring singleton'),
        p: t(
          'Singleton cổ điển là một object cho mỗi class loader. Bean singleton của Spring là một object cho mỗi định nghĩa bean trong một container. Bạn có thể có hai bean cùng class, và có thể thay chúng khi test.',
          'A classic singleton is one object per class loader. A Spring singleton bean is one object per bean definition in a container. You can have two beans of the same class, and you can replace them in tests.',
        ),
      },
    ],
    code: `final class Registry {
    private Registry() {}

    private static class Holder {            // loaded on first access
        static final Registry INSTANCE = new Registry();
    }

    static Registry get() { return Holder.INSTANCE; }
}`,
    trap: t(
      'Singleton không có nghĩa là thread-safe. Nếu nó giữ trạng thái thay đổi được, mọi request cùng sửa chung một chỗ.',
      'Singleton does not mean thread-safe. If it holds mutable state, every request edits the same place.',
    ),
    question: {
      q: t('Viết một Singleton thread-safe và giải thích lựa chọn của bạn.', 'Write a thread-safe Singleton and explain your choice.'),
      points: [
        t('Constructor `private` và một điểm truy cập static', 'A `private` constructor and one static access point'),
        t('Dùng `enum` hoặc holder class', 'Uses an `enum` or a holder class'),
        t('Giải thích vì sao double-checked locking cần `volatile`', 'Explains why double-checked locking needs `volatile`'),
        t('Nêu nhược điểm: trạng thái toàn cục, khó test', 'Names the downsides: global state, hard to test'),
      ],
      followUp: {
        q: t('Bean singleton của Spring có thread-safe không?', 'Are Spring singleton beans thread-safe?'),
        a: t(
          'Không tự động. Chúng an toàn khi không giữ trạng thái thay đổi, nên service thường chỉ có field `final`.',
          'Not automatically. They are safe when they hold no mutable state, which is why services usually have only `final` fields.',
        ),
      },
    },
  },
  {
    id: 'strategy',
    branch: 'patterns',
    weight: 'must',
    title: t('Strategy thay cho chuỗi if-else', 'Strategy instead of an if-else chain'),
    summary: t(
      'Pattern rất hay dùng trong dự án, và là cách quen thuộc để hiện thực OCP.',
      'A pattern you will use often at work, and a familiar way to implement OCP.',
    ),
    sections: [
      {
        h: t('Ý tưởng', 'The idea'),
        p: t(
          'Đóng gói từng thuật toán sau một interface chung để thay thế cho nhau lúc chạy. JDK dùng nó ở `Comparator`: `sort` giữ nguyên, cách so sánh do bạn đưa vào. Với strategy không có trạng thái, một lambda là đủ.',
          'Wrap each algorithm behind a shared interface so they can be swapped at runtime. The JDK does this with `Comparator`: `sort` stays the same and you supply the comparison. For a stateless strategy, a lambda is enough.',
        ),
      },
      {
        h: t('Kết hợp với Spring', 'With Spring'),
        p: t(
          'Inject `Map<String, ShippingFee>` và Spring điền tên bean làm key. Việc chọn strategy trở thành một lần tra map, không còn `switch`.',
          'Inject a `Map<String, ShippingFee>` and Spring fills in bean names as keys. Choosing a strategy becomes one map lookup instead of a `switch`.',
        ),
      },
    ],
    code: `@Component("express")
class ExpressFee implements ShippingFee {
    public Money calculate(Parcel p) { return p.weight().times(12_000); }
}

@Service
class ShippingService {
    private final Map<String, ShippingFee> fees;   // "express" -> ExpressFee
    ShippingService(Map<String, ShippingFee> fees) { this.fees = fees; }
}`,
    trap: t(
      'Strategy và State có cấu trúc giống hệt nhau. Với Strategy, người gọi chọn thuật toán. Với State, object tự chuyển trạng thái.',
      'Strategy and State share the same structure. With Strategy the caller picks the algorithm. With State the object moves itself between states.',
    ),
    question: {
      q: t('Bạn đã dùng design pattern nào trong dự án thật? Vì sao?', 'Which design pattern have you used in a real project, and why?'),
      points: [
        t('Nêu vấn đề trước, pattern sau', 'States the problem first, then the pattern'),
        t('Mô tả được các thành phần: interface, các cài đặt, nơi chọn', 'Describes the parts: interface, implementations, where selection happens'),
        t('Nói được lợi ích cụ thể, như thêm loại mới không sửa code cũ', 'Names a concrete gain, such as adding a type without touching old code'),
        t('Biết khi nào không cần pattern', 'Knows when the pattern is not needed'),
      ],
      followUp: {
        q: t('Chỉ có hai nhánh if thì có nên dùng Strategy không?', 'With only two if branches, would you use Strategy?'),
        a: t(
          'Thường là không. Hai nhánh ngắn và ổn định đọc dễ hơn ba class mới. Hãy tách khi nhánh thứ ba xuất hiện hoặc logic dài ra.',
          'Usually not. Two short, stable branches read better than three new classes. Extract when a third arrives or the logic grows.',
        ),
      },
    },
  },
  {
    id: 'proxy',
    branch: 'patterns',
    weight: 'must',
    title: t('Proxy, pattern đứng sau Spring', 'Proxy, the pattern behind Spring'),
    summary: t(
      '@Transactional, @Cacheable, @Async mặc định đều chạy qua proxy. Hiểu nó thì nhiều lỗi lạ của Spring trở nên dễ hiểu.',
      '@Transactional, @Cacheable and @Async all run through proxies by default. Understand this and many odd Spring failures make sense.',
    ),
    sections: [
      {
        h: t('Người đứng giữa', 'The one in the middle'),
        p: t(
          'Proxy có cùng giao diện với object thật và đứng trước nó, thêm việc trước hoặc sau lời gọi: mở transaction, kiểm tra quyền, ghi log. Người gọi không biết mình đang nói chuyện với proxy.',
          'A proxy has the same interface as the real object and stands in front of it, adding work before or after a call: opening a transaction, checking permissions, logging. The caller does not know it is talking to a proxy.',
        ),
      },
      {
        h: t('JDK proxy và CGLIB', 'JDK proxies and CGLIB'),
        p: t(
          'JDK dynamic proxy cần interface và tạo class cài đặt lúc chạy. CGLIB tạo class con của class thật, nên không cần interface nhưng không chặn được method `final` hay `private`. Spring Boot mặc định dùng CGLIB.',
          'A JDK dynamic proxy needs an interface and generates an implementation at runtime. CGLIB generates a subclass of the real class, so it needs no interface but cannot intercept `final` or `private` methods. Spring Boot defaults to CGLIB.',
        ),
      },
    ],
    code: `OrderService real = new DefaultOrderService();

OrderService proxy = (OrderService) Proxy.newProxyInstance(
    OrderService.class.getClassLoader(),
    new Class<?>[] { OrderService.class },
    (self, method, args) -> {
        long start = System.nanoTime();
        try { return method.invoke(real, args); }
        finally { log(method.getName(), System.nanoTime() - start); }
    });`,
    trap: t(
      'Proxy và Decorator giống nhau về cấu trúc. Proxy kiểm soát việc truy cập, Decorator thêm chức năng và thường được xếp chồng có chủ ý.',
      'Proxy and Decorator look alike. A Proxy controls access, while a Decorator adds features and is usually stacked on purpose.',
    ),
    question: {
      q: t('Spring dùng Proxy pattern ở đâu và nó hoạt động thế nào?', 'Where does Spring use the Proxy pattern and how does it work?'),
      points: [
        t('AOP, `@Transactional`, `@Cacheable`, `@Async`', 'AOP, `@Transactional`, `@Cacheable`, `@Async`'),
        t('Container trả về proxy thay cho bean thật', 'The container hands out a proxy in place of the bean'),
        t('JDK proxy cần interface, CGLIB tạo class con', 'JDK proxies need an interface, CGLIB creates a subclass'),
        t('Gọi nội bộ qua `this` không đi qua proxy', 'Internal calls through `this` bypass the proxy'),
      ],
      followUp: {
        q: t('Làm sao nhận ra một bean đang là proxy?', 'How can you tell a bean is a proxy?'),
        a: t(
          'In `bean.getClass()` sẽ thấy tên chứa `$$SpringCGLIB$$` hoặc `$Proxy`, hoặc gọi `AopUtils.isAopProxy(bean)`.',
          'Print `bean.getClass()` and look for `$$SpringCGLIB$$` or `$Proxy` in the name, or call `AopUtils.isAopProxy(bean)`.',
        ),
      },
    },
  },
  {
    id: 'observer',
    branch: 'patterns',
    weight: 'often',
    title: t('Observer và sự kiện trong ứng dụng', 'Observer and application events'),
    summary: t(
      'Báo cho những bên quan tâm mà không cần biết họ là ai.',
      'Notify everyone who cares without knowing who they are.',
    ),
    sections: [
      {
        h: t('Cắt phụ thuộc trực tiếp', 'Cutting direct dependencies'),
        p: t(
          'Đặt hàng xong cần gửi email, cộng điểm, báo kho. Nếu `OrderService` gọi từng nơi, nó phình to theo mỗi yêu cầu mới. Với Observer, nó phát một sự kiện `OrderPlaced`, và mỗi bên tự đăng ký lắng nghe.',
          'After an order, you send email, add points and notify the warehouse. If `OrderService` calls each one, it grows with every requirement. With Observer it publishes an `OrderPlaced` event and each party subscribes.',
        ),
      },
      {
        h: t('Sự kiện trong Spring', 'Events in Spring'),
        p: t(
          '`ApplicationEventPublisher` phát, `@EventListener` nhận, mặc định chạy đồng bộ trên cùng thread. `@TransactionalEventListener` mặc định chờ commit xong mới chạy, nhờ đó không gửi email cho một đơn hàng đã bị rollback.',
          '`ApplicationEventPublisher` publishes and `@EventListener` receives, synchronously on the same thread by default. `@TransactionalEventListener` waits for the commit by default, so you never email about an order that was rolled back.',
        ),
      },
    ],
    code: `record OrderPlaced(long orderId) {}

@Transactional
public void place(Order order) {
    repository.save(order);
    events.publishEvent(new OrderPlaced(order.getId()));
}

@TransactionalEventListener            // runs after commit
void sendEmail(OrderPlaced event) { /* ... */ }`,
    trap: t(
      'Sự kiện trong bộ nhớ sẽ mất nếu ứng dụng sập ngay sau commit. Việc không được phép mất cần message broker cùng transactional outbox.',
      'In-memory events are lost if the application crashes right after the commit. Work you cannot lose needs a message broker with a transactional outbox.',
    ),
    question: {
      q: t('Khi nào bạn dùng sự kiện thay vì gọi service trực tiếp?', 'When would you use events instead of calling a service directly?'),
      points: [
        t('Khi nơi phát không cần kết quả từ nơi nhận', 'When the publisher needs no result from the receiver'),
        t('Giảm phụ thuộc, thêm người nhận không sửa nơi phát', 'Less coupling: new receivers need no change to the publisher'),
        t('Listener của Spring mặc định là đồng bộ', 'Spring listeners are synchronous by default'),
        t('Đánh đổi: luồng xử lý khó lần theo hơn', 'Trade-off: the flow is harder to trace'),
      ],
      followUp: {
        q: t('Listener đồng bộ ném exception thì sao?', 'What if a synchronous listener throws?'),
        a: t(
          'Exception lan về nơi phát và có thể làm rollback transaction đang mở.',
          'It propagates to the publisher and can roll back the open transaction.',
        ),
      },
    },
  },
]
