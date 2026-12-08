# 훅들이 같이 쓰는 검사 목록. 직접 실행하지 않고 다른 훅이 불러 쓴다.
# 이 폴더(tools/hooks/) 안의 파일은 내용 검사에서 빠진다. 목록이 여기 있어야 하니까.

# 커밋 메시지와 작성자 이름에 나오면 안 되는 것.
# 이 저장소는 혼자 쓰므로 공동작성자 줄은 무엇이든 막는다.
MSG_MARKS='co-authored-by|generated (with|by)|(made|written|built) (with|by) (an? )?ai|claude|anthropic|codex|copilot|chatgpt|openai|gemini|cursor (ai|agent)|windsurf|🤖|-session:'

# 파일 이름에 나오면 안 되는 것. 자동으로 읽히는 설정 파일 이름은 그 자체가 표기가 된다.
NAME_MARKS='claude|codex|copilot|chatgpt|openai|gemini|anthropic|cursorrules|windsurf|(^|/)agents\.md$|(^|/)\.cursor/'

# 새로 들어가는 줄에 나오면 안 되는 것 (크레딧 형태만 본다).
# 서비스가 쓰는 외부 회사 이름을 설명하는 문장은 막지 않는다.
LINE_MARKS='co-authored-by|noreply@anthropic|claude\.ai/code|claude\.com/claude-code|generated (with|by) .{0,20}(claude|codex|copilot|chatgpt|gpt|gemini|cursor|ai)|(made|written|built|created) (with|by) .{0,10}(claude|codex|copilot|chatgpt|gpt|gemini|cursor)|name="generator"[^>]*(claude|gpt|codex|copilot|gemini|ai)|🤖'
