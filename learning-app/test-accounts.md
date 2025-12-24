# 学习App测试账号

## 可用的测试账号

### 虚拟学生账号（密码统一为：123456）

| 用户名 | 姓名 | 年级 | 邮箱 | 手机号 |
|--------|------|------|------|--------|
| student1 | 张三 | 初中三年级 | zhangsan@example.com | 13800138001 |
| student2 | 李四 | 初中二年级 | lisi@example.com | 13800138002 |
| student3 | 王五 | 初中一年级 | wangwu@example.com | 13800138003 |
| student4 | 赵六 | 高中一年级 | zhaoliu@example.com | 13800138004 |
| student5 | 钱七 | 高中二年级 | qianqi@example.com | 13800138005 |
| zhangxiaoming | 张小明 | 七年级 | zhangxiaoming@example.com | - |
| lixiaohong | 李小红 | 八年级 | lixiaohong@example.com | - |
| wangxiaogang | 王小刚 | 九年级 | wangxiaogang@example.com | - |
| testuser | 测试用户 | 初中一年级 | test@example.com | 13800138999 |

### 测试说明

1. **统一密码**：所有账号的密码都是 `123456`
2. **数据表结构**：
   - 登录和注册功能使用 `users` 表
   - 学生详细信息存储在 `students` 表中
   - 密码使用 bcrypt 哈希存储（10轮盐值）
3. **API端点**：
   - 登录：`POST /api/auth/login`
   - 注册：`POST /api/auth/register`
   - 获取用户信息：`GET /api/auth/user`
   - 初始化测试用户：`POST /api/auth/init-users`

### 使用方法

1. 打开学习App
2. 使用任意测试账号登录
3. 密码统一输入：123456
4. 即可体验完整的学习功能

### 注意事项

- 这些账号仅用于测试目的
- 请勿在生产环境中使用这些密码
- 建议正式用户注册时使用更安全的密码