"""Verifica orientações nos documentos HTML e nas marcações dos componentes JavaScript."""
from __future__ import annotations
from html.parser import HTMLParser
from dataclasses import dataclass, field

ACOES = {'button', 'submit', 'reset', 'image', 'hidden'}
NATIVOS = {'checkbox', 'radio', 'range', 'file', 'color', 'date', 'time', 'month', 'week', 'datetime-local'}
PAPEIS = {'textbox', 'searchbox', 'combobox', 'slider', 'spinbutton', 'checkbox', 'radio', 'radiogroup', 'switch', 'listbox'}

@dataclass
class Controle:
    tipo: str
    atributos: dict
    linha: int
    primeira_opcao: dict | None = None
    texto_opcao: list = field(default_factory=list)


class Orientacoes(HTMLParser):
    def __init__(self):
        super().__init__()
        self.controles = []
        self.descricoes = {}
        self.descricao = None
        self.seletor = None
        self.le_opcao = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in {'small', 'p', 'span', 'div', 'legend', 'label'} and a.get('id'):
            self.descricao = (tag, a['id'])
            if 'hidden' not in a and a.get('aria-hidden') != 'true':
                self.descricoes[a['id']] = []
        if tag == 'option' and self.seletor:
            self.le_opcao = self.seletor.primeira_opcao is None
            if self.le_opcao:
                self.seletor.primeira_opcao = a
        if tag in {'input', 'select', 'textarea'} or a.get('role') in PAPEIS or 'contenteditable' in a and a['contenteditable'] != 'false':
            tipo = (a.get('type') or 'text').lower() if tag == 'input' else a.get('role', tag)
            controle = Controle(tipo, a, self.getpos()[0])
            self.controles.append(controle)
            if tag == 'select':
                self.seletor = controle

    def handle_data(self, data):
        if self.descricao and self.descricao[1] in self.descricoes:
            self.descricoes[self.descricao[1]].append(data)
        if self.le_opcao and self.seletor:
            self.seletor.texto_opcao.append(data)

    def handle_endtag(self, tag):
        if self.descricao and self.descricao[0] == tag:
            self.descricao = None
        if tag in {'select', 'option'}:
            self.le_opcao = False
        if tag == 'select':
            self.seletor = None

    def problemas(self):
        for campo in self.controles:
            tipo, a = campo.tipo, campo.atributos
            if tipo in ACOES:
                continue
            descricao = any(''.join(self.descricoes.get(i, [])).strip()
                            for i in (a.get('aria-describedby') or '').split())
            if tipo == 'select':
                opcao = campo.primeira_opcao
                com_convite = opcao is not None and opcao.get('value') == '' and ''.join(campo.texto_opcao).strip()
                valido = com_convite or descricao
            elif tipo in {'textbox', 'searchbox'} or 'contenteditable' in a:
                valido = (a.get('aria-placeholder') or '').strip() and descricao
            elif tipo in NATIVOS | PAPEIS:
                valido = descricao
            else:  # textarea e inputs de texto, inclusive o fallback de um tipo desconhecido.
                valido = (a.get('placeholder') or '').strip()
            if not valido:
                nome = a.get('name') or a.get('id') or tipo
                yield f'linha {campo.linha}, {nome} ({tipo}): falta um placeholder ou uma orientação aplicável ao controle.'


def verificar_orientacoes(dist):
    erros = []
    for caminho in sorted([*dist.rglob('*.html'), *dist.rglob('*.js')]):
        if caminho.relative_to(dist).parts[0] in ('client','server'): continue
        parser = Orientacoes()
        parser.feed(caminho.read_text(encoding='utf8'))
        parser.close()
        erros.extend(f'{caminho.relative_to(dist)} — {mensagem}' for mensagem in parser.problemas())
    if erros:
        raise ValueError('Orientação de preenchimento obrigatória:\n' + '\n'.join(erros))
