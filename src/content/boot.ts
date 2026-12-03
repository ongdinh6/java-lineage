import { t, type Article } from './types'

export const boot: Article[] = [
  {
    id: 'auto-configuration',
    branch: 'boot',
    weight: 'must',
    title: t('Auto-configuration hoạt động thế nào', 'How auto-configuration works'),
    summary: t(
      'Bản chất là những class cấu hình đi kèm điều kiện.',
      'At heart, configuration classes with conditions attached.',
    ),
    sections: [
      {
        h: t('Bên trong @SpringBootApplication', 'Inside @SpringBootApplication'),
        p: t(
          'Nó gộp ba annotation: `@SpringBootConfiguration`, `@ComponentScan` và `@EnableAutoConfiguration`. Cái cuối đọc danh sách class trong file `META-INF/spring/...AutoConfiguration.imports` của từng thư viện trên classpath.',
          'It combines three annotations: `@SpringBootConfiguration`, `@ComponentScan` and `@EnableAutoConfiguration`. The last one reads class lists from each library\'s `META-INF/spring/...AutoConfiguration.imports` file on the classpath.',
        ),
      },
      {
        h: t('Điều kiện quyết định', 'Conditions decide'),
        p: t(
          '`@ConditionalOnClass` kiểm tra thư viện có mặt, `@ConditionalOnMissingBean` nhường chỗ nếu bạn đã tự khai báo bean, `@ConditionalOnProperty` đọc cấu hình. Vì vậy thường chỉ cần định nghĩa bean của mình là bản mặc định tự lùi lại. Chạy với `--debug` để xem báo cáo vì sao từng cấu hình được bật hay không.',
          '`@ConditionalOnClass` checks for a library, `@ConditionalOnMissingBean` backs off if you declared your own bean, and `@ConditionalOnProperty` reads settings. So defining your own bean is usually enough to replace a default. Run with `--debug` for a report on why each configuration was applied or skipped.',
        ),
      },
    ],
    code: `@AutoConfiguration
@ConditionalOnClass(SmsClient.class)
class SmsAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean            // your own bean wins
    SmsClient smsClient(SmsProperties props) {
        return new SmsClient(props.apiKey());
    }
}`,
    trap: t(
      'Đừng lẫn starter với auto-configuration. Starter chỉ là một gói phụ thuộc, phần tạo bean nằm ở auto-configuration.',
      'Do not confuse starters with auto-configuration. A starter is only a bundle of dependencies. Auto-configuration creates the beans.',
    ),
    question: {
      q: t('Spring Boot khác Spring Framework ở điểm nào? Auto-configuration hoạt động ra sao?', 'How does Spring Boot differ from Spring Framework, and how does auto-configuration work?'),
      points: [
        t('Boot xây trên Spring: starter, server nhúng, cấu hình mặc định', 'Boot builds on Spring: starters, embedded server, sensible defaults'),
        t('`@EnableAutoConfiguration` nạp danh sách class cấu hình', '`@EnableAutoConfiguration` loads a list of configuration classes'),
        t('Các annotation `@Conditional...` quyết định bật hay không', '`@Conditional...` annotations decide whether each applies'),
        t('Bean của bạn được ưu tiên nhờ `@ConditionalOnMissingBean`', 'Your bean wins thanks to `@ConditionalOnMissingBean`'),
      ],
      followUp: {
        q: t('Thứ tự ưu tiên cấu hình: application.yml hay biến môi trường?', 'Which wins: application.yml or an environment variable?'),
        a: t(
          'Biến môi trường thắng file cấu hình, và tham số dòng lệnh thắng cả hai. Nhờ vậy một bản build chạy được ở nhiều môi trường.',
          'Environment variables override the file, and command-line arguments override both. That lets one build run in many environments.',
        ),
      },
    },
  },
  {
    id: 'rest-errors',
    branch: 'boot',
    weight: 'often',
    title: t('REST API: validation và xử lý lỗi', 'REST APIs: validation and error handling'),
    summary: t(
      'Chọn đúng mã trạng thái, kiểm tra đầu vào ở biên, và trả lỗi theo một định dạng.',
      'Choose the right status code, validate at the edge, and return errors in one format.',
    ),
    sections: [
      {
        h: t('Validation ở biên', 'Validation at the edge'),
        p: t(
          'Đặt ràng buộc lên DTO và thêm `@Valid` ở controller. Sai định dạng thì Spring trả 400 trước khi code của bạn chạy. Quy tắc cần dữ liệu, như "email đã tồn tại", thuộc về service và thường trả 409.',
          'Put constraints on the DTO and add `@Valid` in the controller. Malformed input returns 400 before your code runs. Rules that need data, such as "email already exists", belong in the service and usually return 409.',
        ),
      },
      {
        h: t('Một chỗ xử lý lỗi', 'One place for errors'),
        p: t(
          '`@RestControllerAdvice` đổi exception thành phản hồi HTTP cho toàn bộ API. `ProblemDetail` (từ Spring 6) theo chuẩn RFC 9457, nên client chỉ cần học một cấu trúc. Không trả stack trace ra ngoài.',
          '`@RestControllerAdvice` turns exceptions into HTTP responses for the whole API. `ProblemDetail` (since Spring 6) follows RFC 9457, so clients learn a single shape. Never send stack traces out.',
        ),
      },
    ],
    code: `record CreateUser(@NotBlank String name, @Email @NotBlank String email) {}

@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(EmailTaken.class)
    ProblemDetail handle(EmailTaken e) {
        return ProblemDetail.forStatusAndDetail(
            HttpStatus.CONFLICT, "This email is already registered.");
    }
}`,
    trap: t(
      'Trả 200 kèm `{"success": false}` làm hỏng cache, monitoring và cơ chế retry, vì chúng đều đọc mã trạng thái.',
      'Returning 200 with `{"success": false}` breaks caching, monitoring and retries, because all of them read the status code.',
    ),
    question: {
      q: t('Bạn xử lý exception trong một REST API Spring Boot như thế nào?', 'How do you handle exceptions in a Spring Boot REST API?'),
      points: [
        t('Tập trung tại `@RestControllerAdvice`', 'Centralised in `@RestControllerAdvice`'),
        t('Ánh xạ exception nghiệp vụ sang đúng mã HTTP', 'Maps business exceptions to the right HTTP code'),
        t('Một định dạng lỗi chung như `ProblemDetail`', 'One shared error format such as `ProblemDetail`'),
        t('Log chi tiết ở server, không lộ stack trace', 'Logs detail on the server and never leaks stack traces'),
      ],
      followUp: {
        q: t('PUT, PATCH và POST khác nhau về tính idempotent thế nào?', 'How do PUT, PATCH and POST differ in idempotency?'),
        a: t(
          'PUT idempotent: gọi nhiều lần cho cùng trạng thái. POST thì không. PATCH không được bảo đảm, tùy cách thiết kế.',
          'PUT is idempotent: repeating it leaves the same state. POST is not. PATCH is not guaranteed to be and depends on the design.',
        ),
      },
    },
  },
  {
    id: 'n-plus-one',
    branch: 'boot',
    weight: 'must',
    title: t('JPA và bài toán N+1 query', 'JPA and the N+1 query problem'),
    summary: t(
      'Lấy 100 đơn hàng mà chạy 101 câu SQL. Cách phát hiện và ba cách sửa.',
      'Load 100 orders, run 101 SQL statements. How to detect it and three ways to fix it.',
    ),
    sections: [
      {
        h: t('Nó xuất hiện thế nào', 'How it appears'),
        p: t(
          'Một câu truy vấn lấy danh sách đơn hàng. Sau đó mỗi lần chạm vào `order.getItems()` là một câu truy vấn nữa vì quan hệ được nạp lười. Đổi sang `EAGER` không giải quyết được: với JPQL, Hibernate vẫn chạy thêm câu lệnh, và giờ bạn trả giá ở mọi nơi.',
          'One query loads the orders. Then each touch of `order.getItems()` runs another, because the relation is lazy. Switching to `EAGER` does not fix it: with JPQL, Hibernate still issues the extra statements, and now you pay everywhere.',
        ),
      },
      {
        h: t('Ba cách sửa', 'Three fixes'),
        p: t(
          '`JOIN FETCH` hoặc `@EntityGraph` để lấy cùng lúc. `@BatchSize` hoặc `default_batch_fetch_size` để gom thành vài câu `IN`. DTO projection khi chỉ cần đọc vài cột, thường là cách nhẹ nhất.',
          '`JOIN FETCH` or `@EntityGraph` to load together. `@BatchSize` or `default_batch_fetch_size` to group into a few `IN` queries. A DTO projection when you only read a few columns, often the lightest.',
        ),
      },
    ],
    code: `interface OrderRepository extends JpaRepository<Order, Long> {

    @Query("select distinct o from Order o join fetch o.items where o.status = :s")
    List<Order> findWithItems(@Param("s") Status status);

    @EntityGraph(attributePaths = "customer")
    Page<Order> findByStatus(Status status, Pageable page);
}`,
    trap: t(
      '`JOIN FETCH` một collection kèm phân trang khiến Hibernate nạp mọi dòng rồi cắt trang trong bộ nhớ. Hãy phân trang theo id trước, rồi fetch theo danh sách id đó.',
      '`JOIN FETCH` on a collection combined with paging makes Hibernate load every row and page in memory. Page over ids first, then fetch by those ids.',
    ),
    question: {
      q: t('N+1 query là gì? Bạn phát hiện và sửa nó thế nào?', 'What is the N+1 query problem? How do you detect and fix it?'),
      points: [
        t('Một câu lấy danh sách, N câu lấy quan hệ', 'One query for the list, N for the relations'),
        t('Phát hiện: bật log SQL, đếm câu lệnh, dùng APM', 'Detect: SQL logs, statement counts, an APM tool'),
        t('Sửa bằng `JOIN FETCH` hoặc `@EntityGraph`', 'Fix with `JOIN FETCH` or `@EntityGraph`'),
        t('Batch size hoặc DTO projection là lựa chọn khác', 'Batch size or DTO projection as alternatives'),
        t('Biết `EAGER` không phải cách sửa', 'Knows `EAGER` is not a fix'),
      ],
      followUp: {
        q: t('LazyInitializationException xảy ra khi nào?', 'When does a LazyInitializationException occur?'),
        a: t(
          'Khi chạm vào quan hệ lười sau lúc session đã đóng. Hãy nạp đủ dữ liệu trong service và trả ra DTO.',
          'When you touch a lazy relation after the session has closed. Load what you need in the service and return a DTO.',
        ),
      },
    },
  },
  {
    id: 'security-jwt',
    branch: 'boot',
    weight: 'often',
    title: t('Spring Security và JWT', 'Spring Security and JWT'),
    summary: t(
      'Request đi qua những gì trước khi tới controller, và JWT đánh đổi điều gì.',
      'What a request passes through before the controller, and what JWT trades away.',
    ),
    sections: [
      {
        h: t('Chuỗi filter', 'The filter chain'),
        p: t(
          'Mọi request đi qua `SecurityFilterChain`. Một filter đọc thông tin đăng nhập và xác thực, kết quả được đặt vào `SecurityContextHolder`, rồi filter phân quyền quyết định cho đi tiếp hay không. Chưa xác thực trả 401, thiếu quyền trả 403.',
          'Every request passes through the `SecurityFilterChain`. One filter reads and authenticates credentials, the result goes into `SecurityContextHolder`, and an authorization filter decides whether to continue. Unauthenticated returns 401, insufficient rights returns 403.',
        ),
      },
      {
        h: t('JWT được và mất', 'What JWT gives and takes'),
        p: t(
          'Server không cần lưu session: chỉ cần kiểm tra chữ ký và hạn dùng. Đổi lại, khó thu hồi token trước khi hết hạn nếu không lưu thêm trạng thái. Cách phổ biến là access token sống vài phút, kèm refresh token lưu ở server để có thể hủy.',
          'The server stores no session: it only checks the signature and expiry. In exchange, revoking a token before it expires is hard without keeping extra state. The usual answer is an access token that lives for minutes plus a refresh token stored on the server so it can be cancelled.',
        ),
      },
    ],
    code: `@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(a -> a
            .requestMatchers("/auth/**").permitAll()
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
        .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))
        .build();
}`,
    trap: t(
      'Payload của JWT thông thường chỉ được mã hóa Base64URL, ai cũng đọc được. Chữ ký chống sửa đổi, không che nội dung. Đừng đặt dữ liệu nhạy cảm vào đó.',
      'An ordinary JWT payload is only Base64URL encoded, so anyone can read it. The signature prevents tampering but hides nothing. Keep sensitive data out.',
    ),
    question: {
      q: t('Mô tả luồng xác thực bằng JWT trong Spring Boot.', 'Describe the JWT authentication flow in Spring Boot.'),
      points: [
        t('Đăng nhập đúng thì server ký và trả về token', 'On valid login, the server signs and returns a token'),
        t('Client gửi qua header `Authorization: Bearer`', 'The client sends it in `Authorization: Bearer`'),
        t('Filter kiểm tra chữ ký, hạn dùng rồi đặt `SecurityContext`', 'A filter checks signature and expiry, then sets the `SecurityContext`'),
        t('Phân biệt 401 và 403', 'Distinguishes 401 from 403'),
        t('Nêu cách thu hồi: token ngắn hạn và refresh token', 'Explains revocation: short-lived tokens and refresh tokens'),
      ],
      followUp: {
        q: t('Khi nào có thể tắt CSRF?', 'When can you disable CSRF protection?'),
        a: t(
          'Khi token được gửi bằng header do code của bạn gắn vào. Nếu trình duyệt tự gửi thông tin đăng nhập, như cookie, thì vẫn cần chống CSRF.',
          'When your code attaches the token in a header. If the browser sends credentials automatically, as with cookies, you still need CSRF protection.',
        ),
      },
    },
  },
]
