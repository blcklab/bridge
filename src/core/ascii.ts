import { renderText } from '@blcklab/sumijs/text'
import { block } from '@blcklab/sumijs/fonts/block'

/**
 * Render Bridge's boot logo with SumiJS.
 *
 * Bridge owns terminal presentation and color spans; SumiJS owns glyph rendering.
 */
export function generateAsciiLogo(text = 'CLI'): string[] {
  const result = renderText(text, {
    font: block,
    layout: 'full',
    trim: true,
  })

  const plain = result.toPlainText({
    preserveTrailingWhitespace: false,
    finalNewline: false,
    lineEnding: '\n',
  })

  return plain ? plain.split('\n') : []
}
