import { useState } from 'react'
import { Bot } from 'lucide-react'
import { FeedbackMorph, defaultFeedbackMoods, type FeedbackSubmission } from '@/components/arc/feedback-morph/feedback-morph'
import { ResponseFeedback, type FeedbackEvent } from '@/components/arc/response-feedback/response-feedback'
import './feedback-opinions.css'

const moods = [
  ['很不满意', '哪一步让你没法继续？'],
  ['不满意', '哪里用起来不顺手？'],
  ['一般', '你希望先改进什么？'],
  ['满意', '哪项操作帮到了你？'],
  ['很满意', '你最喜欢哪处设计？']
].map(([label, prompt], index) => ({ ...defaultFeedbackMoods[index], label, prompt }))

export default function FeedbackOpinions() {
  const [answer, setAnswer] = useState<FeedbackEvent>()
  const [note, setNote] = useState<FeedbackSubmission>()

  return <div className="fb-opinions">
    <article className="fb-panel">
      <header>
        <h3>回答评价</h3>
        <p className="fb-muted">选择有用或无用，再次点按可撤回评价。</p>
      </header>
      <ResponseFeedback
        className="fb-answer"
        prompt="采纳了 Agent 的回答，就能直接发布到知识库吗？"
        model={{ name: 'NeoLab 知识助手', mark: <Bot size={16} strokeWidth={1.75} aria-hidden="true" /> }}
        copyText={null}
        positiveReasons={['结论准确', '步骤清楚', '节省时间']}
        negativeReasons={['结论有误', '缺少依据', '步骤不全', '答非所问']}
        commentPlaceholder="补充说明（选填）"
        privacyNote="仅在本页记录"
        thanksMessage="已在本页记录"
        onFeedback={setAnswer}
      >
        <p>还不能。采纳只代表这次回答符合业务需要。把回答加入知识候选后，先由负责人核对来源和版本，验证通过后再由有权限的成员发布。</p>
      </ResponseFeedback>
      <p className="fb-receipt" role="status">
        {answer && (answer.rating
          ? [answer.rating === 'up' ? '已评为有用' : '已评为无用', ...answer.reasons, answer.comment].filter(Boolean).join(' · ')
          : '已撤回评价')}
      </p>
    </article>
    <article className="fb-panel">
      <header>
        <h3>页面建议</h3>
        <p className="fb-muted">选个心情，或写下对这页的改进建议。</p>
      </header>
      <FeedbackMorph
        className="fb-page-note"
        label="提建议"
        title="这页用起来怎么样？"
        moods={moods}
        placeholder="哪一步可以更顺手？"
        successLabel="已在本页记录"
        onSubmit={setNote}
      />
      <p className="fb-receipt" role="status">
        {note && ['本页最近一次反馈', moods.find(item => item.value === note.mood)?.label, note.message].filter(Boolean).join(' · ')}
      </p>
    </article>
  </div>
}
