# 共同出版编辑室 / CMS 使用指南

## 日常编辑
- 入口：https://natives-cms-test.pages.dev/admin/
- 使用自己的 GitHub 账号登录；维护者需先授予 publishing 仓库写入权限。
- 出版物：点击列表中的单本出版物进入独立编辑页；点击 New / 新增创建新出版物，保存后自动进入同一列表。填写中英文标题、简介、分类、封面及可选内页。自动编号只读，无须填写。
- 公告与活动：添加公告，填写日期、双语标题和正文。保存后首页显示最新公告。
- 关于我们、流通空间、开放出版手册：打开相应栏目编辑；手册章节和内容块可分别调整。
- 保存后等待 Cloudflare 部署成功，再刷新网站核对。若部署失败，检查 Cloudflare 部署记录。
- 不要上传私人财务、未授权出版文件、密钥或个人隐私。仓库公开，Git 历史亦可能保留删除前的内容。
- 多人编辑同一个列表时请避免同时保存；出版物各自拥有独立 JSON 文件，其他栏目仍使用共享 JSON 文件，存在并发冲突风险。遇到冲突，先复制自己的改动，再刷新并合并。
- 删除条目会使该内容从目录移除。恢复可通过 GitHub 历史进行。

## 网站自动生成目录（维护者一次性配置）
Cloudflare Pages 项目 natives-cms-test → Settings → Build & deployments → Build configurations：Framework preset None，Build command `node build-catalog.cjs`，Build output directory `/`（保持原值），Root directory 保持原值。保存后重新部署最新提交。每次部署从 content/zines/ 的独立文件生成 content/publications.json，不应手动编辑生成的目录。若未设置此构建命令，后台保存仍会写入独立文件，但公开页面可能继续显示旧目录。

## 维护与上线
当前 /admin/ 仍写入 cms-test；旧 /sveltia-test/ 入口转向 /admin/。
正式上线前验证双语页面、添加/修改/删除、图片、链接、编号、权限；确认 main 最新内容与测试分支差异。上线时将 admin/config.yml 的 branch 改为 main，并将现有 Cloudflare Pages 项目生产分支切换至 main。保留现有 OAuth 域名和回调地址；若更换后台域名，必须同步检查 OAuth 回调和允许的来源。不要将客户端密钥写入仓库。
生产工具和全球书展资源不在当前网站范围内。
