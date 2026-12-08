"""Prepara a versão de leitura do guia digital a partir do mesmo Markdown distribuído."""
from html import escape
import json

from componentes import ROOT


def build_manual():
    source = ROOT/'dist/assets/manual-quallity.md'
    content = []
    for block in source.read_text(encoding='utf8').strip().split('\n\n'):
        lines = block.splitlines()
        if block.startswith('# '):
            continue  # O título já identifica o controle que abre a versão de leitura.
        if block.startswith('##'):
            heading, title = block.split(' ', 1)
            level = len(heading) + 1
            content.append(f'<h{level}>{escape(title)}</h{level}>')
        elif block.startswith('|'):
            rows = []
            for index, line in enumerate(lines):
                if index == 1:
                    continue
                tag = 'th scope="col"' if index == 0 else 'td'
                cells = [f'<{tag}>{escape(value.strip())}</{tag.split()[0]}>' for value in line.strip('|').split('|')]
                rows.append('<tr>' + ''.join(cells) + '</tr>')
            content.append('<table><thead>' + rows[0] + '</thead><tbody>' + ''.join(rows[1:]) + '</tbody></table>')
        elif block.startswith('- '):
            content.append('<ul>' + ''.join(f'<li>{escape(line[2:])}</li>' for line in lines) + '</ul>')
        else:
            content.append('<p>' + escape(' '.join(lines)) + '</p>')
    output = ROOT/'dist/design-system/guia.js'
    output.write_text('export const guiaDigital = ' + json.dumps(''.join(content), ensure_ascii=False) + ';\n',encoding='utf8')
