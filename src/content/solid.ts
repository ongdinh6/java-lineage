import { t, type Article } from './types'

export const solid: Article[] = [
  {
    id: 'srp',
    branch: 'solid',
    weight: 'must',
    title: t('S: một class, một lý do để thay đổi', 'S: one class, one reason to change'),
    summary: t(
      'Single Responsibility xét xem ai yêu cầu class thay đổi, không đếm số method.',
      'Single Responsibility asks who wants a class to change, not how many methods it has.',
    ),
    sections: [
      {
        h: t('Nhận ra vi phạm', 'Spotting a violation'),
        p: t(
          'Một `InvoiceService` vừa tính thuế, vừa dựng PDF, vừa gửi email sẽ bị sửa khi luật thuế đổi, khi thiết kế đổi, và khi nhà cung cấp email đổi. Ba nhóm người, ba lý do. Mỗi lần sửa một phần là một lần có thể làm hỏng phần khác.',
          'An `InvoiceService` that calculates tax, renders a PDF and sends email changes when tax law changes, when the design changes, and when the email provider changes. Three groups of people, three reasons. Each edit to one part risks breaking another.',
        ),
      },
      {
        h: t('Tách thế nào', 'How to split it'),
        p: t(
          'Tách từng trách nhiệm ra class riêng, rồi giữ lại một class điều phối chỉ gọi theo thứ tự. Test của phần tính thuế lúc này không cần tới máy chủ email.',
          'Move each responsibility into its own class and keep one coordinator that only calls them in order. Tests for the tax logic no longer need an email server.',
        ),
      },
    ],
    code: `class InvoiceService {                     // coordinates, nothing else
    void issue(Order order) {
        Invoice invoice = taxCalculator.calculate(order);
        byte[] pdf = renderer.render(invoice);
        mailer.send(order.customer(), pdf);
    }
}`,
    trap: t(
      'Tách mỗi method thành một class là hiểu sai. Những thứ cùng thay đổi vì một lý do nên ở cùng nhau.',
      'One class per method misreads the principle. Things that change for the same reason belong together.',
    ),
    question: {
      q: t('Single Responsibility nghĩa là gì? Kể một lần bạn đã tách class vì nó.', 'What does Single Responsibility mean? Describe a time you split a class because of it.'),
      points: [
        t('Một class chỉ có một lý do để thay đổi', 'A class has one reason to change'),
        t('Lý do thay đổi gắn với một nhóm người hoặc nghiệp vụ', 'A reason maps to one group of people or business concern'),
        t('Lợi ích: thay đổi cục bộ, dễ test', 'Benefit: local changes and easier tests'),
        t('Có ví dụ thật, gồm trước và sau khi tách', 'Gives a real example, before and after'),
      ],
      followUp: {
        q: t('Làm sao biết mình đã tách quá mức?', 'How do you know you have split too far?'),
        a: t(
          'Khi một thay đổi nhỏ về nghiệp vụ buộc bạn phải sửa nhiều class cùng lúc.',
          'When one small business change forces you to edit many classes at once.',
        ),
      },
    },
  },
  {
    id: 'ocp',
    branch: 'solid',
    weight: 'often',
    title: t('O: mở để mở rộng, đóng để sửa đổi', 'O: open for extension, closed for modification'),
    summary: t(
      'Thêm tính năng bằng cách thêm code mới, thay vì chen thêm nhánh if vào code đang chạy tốt.',
      'Add features by adding code, instead of squeezing another if branch into code that works.',
    ),
    sections: [
      {
        h: t('Chuỗi if là dấu hiệu', 'The if chain is the signal'),
        p: t(
          'Khi mỗi phương thức thanh toán mới lại thêm một nhánh vào cùng một method, mọi lần thêm đều có thể làm hỏng những nhánh cũ. Đưa phần thay đổi ra sau một interface, và method cũ không cần sửa nữa.',
          'When each new payment method adds a branch to the same method, every addition can break the old ones. Put the varying part behind an interface and the old method no longer needs to change.',
        ),
      },
      {
        h: t('Trong Spring', 'In Spring'),
        p: t(
          'Inject `List<PaymentMethod>` và Spring gom mọi bean cùng kiểu cho bạn. Thêm một phương thức thanh toán là thêm một class có `@Component`.',
          'Inject a `List<PaymentMethod>` and Spring collects every bean of that type. Adding a payment method means adding one `@Component` class.',
        ),
      },
    ],
    code: `interface PaymentMethod {
    boolean supports(String type);
    Receipt pay(Order order);
}

Receipt checkout(Order order, String type) {
    return methods.stream()                      // List<PaymentMethod> injected
        .filter(m -> m.supports(type)).findFirst()
        .orElseThrow(() -> new UnsupportedPayment(type))
        .pay(order);
}`,
    trap: t(
      'Tạo interface cho mọi thứ "phòng khi cần" chỉ làm code khó đọc. Hãy mở rộng ở nơi thay đổi đã từng xảy ra.',
      'Adding interfaces everywhere "just in case" only makes code harder to read. Open the places where change has already happened.',
    ),
    question: {
      q: t('Làm sao thêm một loại khuyến mãi mới mà không sửa code tính giá hiện có?', 'How would you add a new discount type without changing the existing pricing code?'),
      points: [
        t('Tách phần thay đổi ra sau một interface', 'Extract the varying part behind an interface'),
        t('Mỗi loại khuyến mãi là một class cài đặt', 'Each discount type is its own implementation'),
        t('Spring gom các bean qua `List` hoặc `Map` được inject', 'Spring collects the beans through an injected `List` or `Map`'),
        t('Nhận ra đây là Strategy pattern', 'Recognises this as the Strategy pattern'),
      ],
      followUp: {
        q: t('Sealed interface và switch có vi phạm OCP không?', 'Do sealed interfaces with switch violate OCP?'),
        a: t(
          'Đó là một đánh đổi. Khi tập loại là cố định, trình biên dịch báo mọi nơi cần sửa khi thêm loại mới, và có thể an toàn hơn việc mở rộng tự do.',
          'It is a trade-off. When the set of types is fixed, the compiler flags every place to update when you add one, which can be safer than open extension.',
        ),
      },
    },
  },
  {
    id: 'lsp',
    branch: 'solid',
    weight: 'often',
    title: t('L: class con phải thay được class cha', 'L: subclasses must stand in for their parent'),
    summary: t(
      'Nếu phải dùng instanceof để né một class con, quan hệ kế thừa đó có vấn đề.',
      'If you need instanceof to work around a subclass, something is wrong with the inheritance.',
    ),
    sections: [
      {
        h: t('Biên dịch được là chưa đủ', 'Compiling is not enough'),
        p: t(
          'Class con không được đòi hỏi nhiều hơn ở đầu vào, không được hứa ít hơn ở đầu ra, và phải giữ các bất biến của class cha. `Square extends Rectangle` biên dịch tốt, nhưng `setWidth` làm đổi luôn chiều cao, phá kỳ vọng của code đang dùng `Rectangle`.',
          'A subclass may not demand more of its inputs, promise less of its outputs, or break the parent\'s invariants. `Square extends Rectangle` compiles, but `setWidth` also changes the height and breaks code written for `Rectangle`.',
        ),
      },
      {
        h: t('Dấu hiệu trong code thật', 'Signs in real code'),
        p: t(
          'Method ném `UnsupportedOperationException`, method override để trống, hoặc người gọi phải kiểm tra `instanceof`. Cách sửa thường là tách interface nhỏ hơn hoặc chuyển sang composition.',
          'Methods that throw `UnsupportedOperationException`, empty overrides, or callers checking `instanceof`. The fix is usually a smaller interface or composition.',
        ),
      },
    ],
    code: `void resize(Rectangle r) {
    r.setWidth(5);
    r.setHeight(4);
    assert r.area() == 20;   // fails for Square: 16
}`,
    trap: t(
      'Đừng chỉ kể ví dụ hình vuông. `List.of(...)` ném lỗi khi gọi `add` là chỗ hay để bàn sâu: tài liệu JDK ghi `add` là thao tác tùy chọn, nên xét theo hợp đồng thì không vi phạm, dù người gọi vẫn dễ bị bất ngờ.',
      'Do not stop at the square example. `List.of(...)` throwing on `add` makes a better discussion: the JDK docs mark `add` as an optional operation, so the contract technically holds, yet callers are still surprised.',
    ),
    question: {
      q: t('Giải thích Liskov Substitution và cho một ví dụ vi phạm.', 'Explain Liskov Substitution and give an example that violates it.'),
      points: [
        t('Object class con thay được class cha mà chương trình vẫn đúng', 'A subclass object can replace its parent and the program stays correct'),
        t('Không siết tiền điều kiện, không nới hậu điều kiện', 'No stronger preconditions, no weaker postconditions'),
        t('Ví dụ vi phạm cụ thể và hậu quả của nó', 'A concrete violation and its consequence'),
        t('Cách sửa: tách interface hoặc dùng composition', 'The fix: split the interface or use composition'),
      ],
      followUp: {
        q: t('LSP liên quan gì tới việc viết mock trong test?', 'What does LSP have to do with mocks in tests?'),
        a: t(
          'Mock cũng là một bản thay thế. Nếu nó trả về điều bản thật không bao giờ trả về, test xanh nhưng không chứng minh được gì.',
          'A mock is also a substitute. If it returns something the real one never would, the test passes but proves nothing.',
        ),
      },
    },
  },
  {
    id: 'isp',
    branch: 'solid',
    weight: 'often',
    title: t('I: interface nhỏ, đúng nhu cầu người dùng', 'I: small interfaces, shaped by their users'),
    summary: t(
      'Không ai nên phụ thuộc vào những method mình không gọi tới.',
      'Nobody should depend on methods they never call.',
    ),
    sections: [
      {
        h: t('Interface phình to', 'The bloated interface'),
        p: t(
          'Một `UserService` ba mươi method khiến màn hình chỉ cần đọc tên người dùng cũng phụ thuộc vào cả xóa và đổi quyền. Mock trong test phải cài những thứ không liên quan, và mỗi thay đổi lan đi rất xa.',
          'A thirty-method `UserService` makes a screen that only reads a user name depend on deletion and role changes too. Test mocks have to stub irrelevant things, and every change spreads far.',
        ),
      },
      {
        h: t('Chia theo người dùng', 'Split by consumer'),
        p: t(
          'Tách theo nhóm người gọi: `UserReader`, `UserAdmin`. Một class có thể implement cả hai. Spring Data làm đúng như vậy: `CrudRepository`, `PagingAndSortingRepository`, hoặc `Repository` rỗng để bạn chỉ khai báo method cần lộ ra.',
          'Split by who calls it: `UserReader`, `UserAdmin`. One class may implement both. Spring Data does exactly this with `CrudRepository`, `PagingAndSortingRepository`, or the empty `Repository`, where you declare only the methods you want exposed.',
        ),
      },
    ],
    code: `interface UserReader { Optional<User> findById(long id); }
interface UserAdmin  { void changeRole(long id, Role role); }

class UserService implements UserReader, UserAdmin { /* ... */ }

class ProfilePage {
    ProfilePage(UserReader users) { /* cannot change roles by accident */ }
}`,
    trap: t(
      'ISP và SRP hay bị nhầm. SRP nhìn từ bên trong class: vì sao nó thay đổi. ISP nhìn từ phía người gọi: họ bị buộc biết những gì.',
      'ISP and SRP are often confused. SRP looks from inside the class: why it changes. ISP looks from the caller: what they are forced to know.',
    ),
    question: {
      q: t('Interface Segregation giải quyết vấn đề gì?', 'What problem does Interface Segregation solve?'),
      points: [
        t('Người gọi không phụ thuộc vào method mình không dùng', 'Callers do not depend on methods they never use'),
        t('Chia interface theo nhu cầu của người dùng', 'Interfaces are split by consumer need'),
        t('Tránh cài đặt rỗng hoặc ném `UnsupportedOperationException`', 'Avoids empty or `UnsupportedOperationException` implementations'),
        t('Phân biệt được với SRP', 'Can tell it apart from SRP'),
      ],
      followUp: {
        q: t('Functional interface có phải là ISP ở mức tối đa không?', 'Is a functional interface ISP taken to its limit?'),
        a: t(
          'Có thể xem là vậy: một method, một nhu cầu. Đổi lại, quá nhiều interface một method làm mất tên gọi nghiệp vụ.',
          'You could say so: one method, one need. The cost is that too many of them lose the business vocabulary.',
        ),
      },
    },
  },
  {
    id: 'dip',
    branch: 'solid',
    weight: 'must',
    title: t('D: phụ thuộc vào trừu tượng', 'D: depend on abstractions'),
    summary: t(
      'Nguyên tắc giúp hiểu vì sao Spring container tồn tại. Nắm chắc nó trước khi học Spring.',
      'The principle that explains why the Spring container exists. Get it solid before you study Spring.',
    ),
    sections: [
      {
        h: t('Đảo chiều cái gì', 'What gets inverted'),
        p: t(
          'Bình thường nghiệp vụ gọi thẳng `MySqlOrderRepository`, nên phần quan trọng phụ thuộc vào chi tiết. Đảo ngược lại: tầng nghiệp vụ sở hữu interface `OrderRepository`, tầng hạ tầng cài đặt nó. Mũi tên phụ thuộc giờ hướng vào nghiệp vụ.',
          'Normally business code calls `MySqlOrderRepository` directly, so the important part depends on a detail. Invert it: the business layer owns an `OrderRepository` interface and the infrastructure layer implements it. The dependency arrow now points at the business.',
        ),
      },
      {
        h: t('DIP, IoC và DI', 'DIP, IoC and DI'),
        p: t(
          'DIP là nguyên tắc thiết kế. IoC là ý tưởng để framework điều khiển luồng và vòng đời thay cho bạn. DI là kỹ thuật cụ thể: đưa phụ thuộc từ ngoài vào, thường qua constructor. Spring dùng DI để hiện thực IoC, và giúp bạn giữ DIP.',
          'DIP is a design principle. IoC is the idea that a framework controls flow and lifecycle for you. DI is a concrete technique: passing dependencies in from outside, usually through the constructor. Spring uses DI to implement IoC, and that helps you keep DIP.',
        ),
      },
    ],
    code: `// domain package
interface OrderRepository { void save(Order order); }

class PlaceOrder {
    private final OrderRepository orders;
    PlaceOrder(OrderRepository orders) { this.orders = orders; }
}

// infrastructure package depends on domain, not the other way round
class JpaOrderRepository implements OrderRepository { /* ... */ }`,
    trap: t(
      'Dùng `@Autowired` không tự động tuân theo DIP. Inject một class cụ thể của tầng hạ tầng vẫn là DI nhưng không đảo chiều phụ thuộc nào cả.',
      'Using `@Autowired` does not give you DIP. Injecting a concrete infrastructure class is still DI, but no dependency has been inverted.',
    ),
    question: {
      q: t('Phân biệt Dependency Inversion, Inversion of Control và Dependency Injection.', 'Distinguish Dependency Inversion, Inversion of Control and Dependency Injection.'),
      points: [
        t('DIP: nguyên tắc, cả hai tầng phụ thuộc vào trừu tượng', 'DIP: a principle, both layers depend on abstractions'),
        t('IoC: quyền điều khiển được chuyển cho framework', 'IoC: control is handed to the framework'),
        t('DI: kỹ thuật truyền phụ thuộc từ ngoài vào', 'DI: a technique for passing dependencies in'),
        t('Interface nên thuộc về tầng nghiệp vụ', 'The interface should belong to the business layer'),
      ],
      followUp: {
        q: t('Có DI mà không cần Spring được không?', 'Can you do DI without Spring?'),
        a: t(
          'Được. Truyền phụ thuộc qua constructor trong `main` chính là DI. Container chỉ tự động hóa việc đó.',
          'Yes. Passing dependencies through constructors in `main` is DI. The container only automates it.',
        ),
      },
    },
  },
]
