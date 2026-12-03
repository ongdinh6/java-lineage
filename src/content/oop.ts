import { t, type Article } from './types'

export const oop: Article[] = [
  {
    id: 'four-pillars',
    branch: 'oop',
    weight: 'must',
    title: t('Bốn tính chất của OOP, nói bằng ví dụ thật', 'The four pillars of OOP, with real examples'),
    summary: t(
      'Ai cũng thuộc định nghĩa. Người phỏng vấn muốn nghe mỗi tính chất giải quyết vấn đề gì.',
      'Everyone knows the definitions. Interviewers want to hear which problem each pillar solves.',
    ),
    sections: [
      {
        h: t('Đóng gói và trừu tượng', 'Encapsulation and abstraction'),
        p: t(
          'Đóng gói là bảo vệ quy tắc của object: số dư chỉ đổi qua `withdraw`, nơi kiểm tra hạn mức. Trừu tượng là chỉ lộ ra điều người dùng cần biết: code gọi `PaymentGateway.charge` mà không quan tâm bên dưới là thẻ hay ví điện tử.',
          'Encapsulation protects an object\'s rules: a balance changes only through `withdraw`, which checks the limit. Abstraction exposes only what the user needs: code calls `PaymentGateway.charge` without caring whether a card or a wallet sits underneath.',
        ),
      },
      {
        h: t('Kế thừa và đa hình', 'Inheritance and polymorphism'),
        p: t(
          'Kế thừa chia sẻ hành vi theo quan hệ "là một". Đa hình cho phép một lời gọi chạy những hành vi khác nhau tùy object thật lúc chạy. Nhờ đa hình, bạn thêm được loại mới mà không sửa code cũ. Nó là nền tảng của SOLID lẫn hầu hết design pattern.',
          'Inheritance shares behaviour along an "is a" relationship. Polymorphism lets one call run different behaviour depending on the actual object at runtime. It lets you add a new type without touching old code, and it underpins SOLID and most design patterns.',
        ),
      },
    ],
    code: `final class Account {
    private BigDecimal balance = BigDecimal.ZERO;

    void withdraw(BigDecimal amount) {
        if (amount.compareTo(balance) > 0) throw new InsufficientFunds();
        balance = balance.subtract(amount);   // the rule cannot be bypassed
    }
}`,
    trap: t(
      'Field `private` đi kèm getter và setter cho tất cả chưa phải là đóng gói. Nếu ai cũng gọi được `setBalance`, quy tắc vẫn nằm ngoài object.',
      'A `private` field with a getter and setter for everything is not encapsulation. If anyone can call `setBalance`, the rule still lives outside the object.',
    ),
    question: {
      q: t('Hãy giải thích bốn tính chất của OOP bằng ví dụ trong dự án của bạn.', 'Explain the four pillars of OOP using examples from your own project.'),
      points: [
        t('Đóng gói: bảo vệ trạng thái và quy tắc nghiệp vụ', 'Encapsulation: protects state and business rules'),
        t('Trừu tượng: che chi tiết sau một hợp đồng', 'Abstraction: hides details behind a contract'),
        t('Kế thừa: chia sẻ hành vi theo quan hệ "là một"', 'Inheritance: shares behaviour along "is a"'),
        t('Đa hình: cùng lời gọi, hành vi theo object lúc chạy', 'Polymorphism: same call, behaviour chosen by the runtime object'),
        t('Có ví dụ cụ thể từ dự án, không chỉ con chó con mèo', 'Uses concrete project examples, not just cats and dogs'),
      ],
      followUp: {
        q: t('Đóng gói và trừu tượng khác nhau ở đâu?', 'Where do encapsulation and abstraction differ?'),
        a: t(
          'Trừu tượng là quyết định lộ ra điều gì. Đóng gói là ngăn truy cập vào phần còn lại.',
          'Abstraction decides what to expose. Encapsulation blocks access to the rest.',
        ),
      },
    },
  },
  {
    id: 'abstract-vs-interface',
    branch: 'oop',
    weight: 'must',
    title: t('Abstract class hay interface', 'Abstract class or interface'),
    summary: t(
      'Từ Java 8 ranh giới đã mờ đi. Khác biệt còn lại nằm ở trạng thái và số lượng kế thừa.',
      'Since Java 8 the line has blurred. What still differs is state and how many you can inherit.',
    ),
    sections: [
      {
        h: t('Khác nhau còn lại', 'What still differs'),
        p: t(
          'Interface có thể chứa method `default`, `static` và `private`, nhưng không có field của instance và không có constructor. Một class implement được nhiều interface nhưng chỉ extends một class. Abstract class giữ được trạng thái chung và kiểm soát quá trình khởi tạo.',
          'An interface can hold `default`, `static` and `private` methods, but no instance fields and no constructor. A class can implement many interfaces but extend only one class. An abstract class can hold shared state and control construction.',
        ),
      },
      {
        h: t('Cách chọn', 'How to choose'),
        p: t(
          'Interface mô tả khả năng: "làm được gì". Abstract class chia sẻ phần cài đặt cho một họ class gần nhau. Mặc định hãy bắt đầu bằng interface, chỉ thêm abstract class khi có trạng thái hoặc khung xử lý lặp lại. `AbstractList` đứng sau `List` là ví dụ kết hợp cả hai.',
          'An interface describes a capability: what something can do. An abstract class shares implementation within a close family. Start with an interface by default, and add an abstract class only when state or a processing skeleton repeats. `AbstractList` behind `List` combines the two.',
        ),
      },
    ],
    code: `interface Exporter {
    void export(Report report, OutputStream out);
}

abstract class AuditedExporter implements Exporter {
    private final AuditLog log;                    // shared state
    protected AuditedExporter(AuditLog log) { this.log = log; }
}`,
    trap: t(
      'Trả lời "interface không có method có thân" là kiến thức trước Java 8. Người phỏng vấn sẽ hỏi tiếp về `default` method.',
      'Answering "interfaces cannot have method bodies" is pre-Java 8 knowledge. Expect a follow-up about `default` methods.',
    ),
    question: {
      q: t('Khi nào bạn chọn abstract class thay vì interface?', 'When do you choose an abstract class over an interface?'),
      points: [
        t('Cần chia sẻ trạng thái (field của instance)', 'You need shared state (instance fields)'),
        t('Cần constructor hoặc kiểm soát khởi tạo', 'You need a constructor or control over construction'),
        t('Các class con thuộc cùng một họ, quan hệ "là một"', 'Subclasses form one family with an "is a" relationship'),
        t('Interface cho phép đa kế thừa kiểu và có `default` method', 'Interfaces allow multiple inheritance of type and have `default` methods'),
      ],
      followUp: {
        q: t('Một class implement hai interface có default method trùng chữ ký thì sao?', 'What if a class implements two interfaces with the same default method signature?'),
        a: t(
          'Không biên dịch được cho tới khi class tự override. Trong đó có thể gọi bản mong muốn bằng `A.super.method()`.',
          'It does not compile until the class overrides the method. Inside, it can call the one it wants with `A.super.method()`.',
        ),
      },
    },
  },
  {
    id: 'composition',
    branch: 'oop',
    weight: 'often',
    title: t('Ưu tiên composition hơn kế thừa', 'Favour composition over inheritance'),
    summary: t(
      'Kế thừa để tái sử dụng code nghe hấp dẫn, cho tới khi class cha thay đổi.',
      'Inheriting to reuse code sounds good until the parent class changes.',
    ),
    sections: [
      {
        h: t('Vì sao kế thừa dễ vỡ', 'Why inheritance is fragile'),
        p: t(
          'Class con phụ thuộc vào chi tiết cài đặt của class cha. Ví dụ kinh điển trong Effective Java: mở rộng `HashSet` để đếm phần tử được thêm. `addAll` của class cha lại gọi `add`, nên mỗi phần tử bị đếm hai lần.',
          'A subclass depends on the implementation details of its parent. The classic Effective Java example extends `HashSet` to count added elements. The parent\'s `addAll` calls `add` internally, so every element is counted twice.',
        ),
      },
      {
        h: t('Composition làm gì khác', 'What composition does differently'),
        p: t(
          'Giữ object kia làm field và ủy quyền cho nó. Bạn chỉ phụ thuộc vào API công khai, có thể thay bản cài đặt lúc chạy, và dễ thay bằng mock khi test. Strategy, Decorator và dependency injection đều dựa trên ý này.',
          'Hold the other object as a field and delegate to it. You depend only on its public API, can swap the implementation at runtime, and can mock it easily. Strategy, Decorator and dependency injection all build on this idea.',
        ),
      },
    ],
    code: `class CountingSet<E> {
    private final Set<E> inner = new HashSet<>();
    private int added;

    void addAll(Collection<? extends E> items) {
        added += items.size();     // correct whatever HashSet does inside
        inner.addAll(items);
    }
}`,
    trap: t(
      'Composition không có nghĩa là cấm kế thừa. Kế thừa vẫn đúng khi quan hệ "là một" bền vững và class cha được thiết kế để mở rộng.',
      'Composition does not ban inheritance. Inheritance is still right when "is a" holds and the parent was designed for extension.',
    ),
    question: {
      q: t('Vì sao người ta khuyên ưu tiên composition hơn inheritance?', 'Why is composition recommended over inheritance?'),
      points: [
        t('Kế thừa buộc class con vào chi tiết cài đặt của class cha', 'Inheritance ties the subclass to parent implementation details'),
        t('Composition chỉ phụ thuộc vào API công khai', 'Composition depends only on the public API'),
        t('Đổi được hành vi lúc chạy và dễ test', 'Behaviour can change at runtime and is easy to test'),
        t('Nêu được trường hợp kế thừa vẫn hợp lý', 'Names a case where inheritance is still right'),
      ],
      followUp: {
        q: t('Cho một ví dụ JDK dùng kế thừa sai chỗ.', 'Name a JDK class that misuses inheritance.'),
        a: t(
          '`Stack` kế thừa `Vector`, nên có thể chèn phần tử vào giữa ngăn xếp. `Properties` kế thừa `Hashtable` cũng tương tự.',
          '`Stack` extends `Vector`, so you can insert into the middle of a stack. `Properties` extending `Hashtable` has the same flaw.',
        ),
      },
    },
  },
  {
    id: 'overload-override',
    branch: 'oop',
    weight: 'often',
    title: t('Overloading và overriding', 'Overloading and overriding'),
    summary: t(
      'Một cái được chọn lúc biên dịch, một cái được chọn lúc chạy.',
      'One is picked at compile time, the other at runtime.',
    ),
    sections: [
      {
        h: t('Ai quyết định và khi nào', 'Who decides, and when'),
        p: t(
          'Overloading là nhiều method cùng tên khác tham số. Trình biên dịch chọn dựa trên kiểu khai báo của đối số. Overriding là class con viết lại method của class cha. JVM chọn dựa trên object thật lúc chạy.',
          'Overloading is several methods with one name and different parameters. The compiler picks using the declared types of the arguments. Overriding is a subclass rewriting a parent method. The JVM picks using the actual object at runtime.',
        ),
      },
      {
        h: t('Luật khi override', 'Rules for overriding'),
        p: t(
          'Cùng chữ ký, kiểu trả về bằng hoặc hẹp hơn, không thu hẹp quyền truy cập, không ném thêm checked exception rộng hơn. Method `static`, `private` và `final` không override được. Luôn viết `@Override` để trình biên dịch bắt lỗi giúp.',
          'Same signature, same or narrower return type, no reduced visibility, no broader checked exceptions. `static`, `private` and `final` methods cannot be overridden. Always write `@Override` so the compiler catches mistakes.',
        ),
      },
    ],
    code: `void print(Object o) { out.println("object"); }
void print(String s) { out.println("string"); }

Object value = "hello";
print(value);        // "object": overload chosen by the declared type`,
    trap: t(
      'Viết `equals(User other)` thay vì `equals(Object other)` là overload, không phải override. `HashMap` và `List.contains` sẽ không bao giờ gọi tới nó.',
      'Writing `equals(User other)` instead of `equals(Object other)` overloads rather than overrides. `HashMap` and `List.contains` will never call it.',
    ),
    question: {
      q: t('Phân biệt overloading và overriding. Method static có override được không?', 'Distinguish overloading from overriding. Can a static method be overridden?'),
      points: [
        t('Overload: khác tham số, chọn lúc biên dịch', 'Overload: different parameters, chosen at compile time'),
        t('Override: cùng chữ ký, chọn lúc chạy theo object thật', 'Override: same signature, chosen at runtime by the real object'),
        t('Method static không override được, chỉ bị che (hiding)', 'Static methods cannot be overridden, only hidden'),
        t('Kiểu trả về được phép hẹp hơn (covariant)', 'The return type may be narrower (covariant)'),
      ],
      followUp: {
        q: t('Gọi method bị override trong constructor của class cha thì sao?', 'What happens if a parent constructor calls an overridden method?'),
        a: t(
          'Bản của class con chạy khi field của nó chưa được khởi tạo, dễ gây `NullPointerException`.',
          'The child version runs before the child\'s fields are initialised, which easily leads to a `NullPointerException`.',
        ),
      },
    },
  },
]
