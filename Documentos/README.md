# Nexo — Dashboard de Gestão Empresarial

Dashboard acadêmica responsiva em português, desenvolvida com React, TypeScript, Vite, Recharts e Lucide. Não há backend, autenticação real ou base de dados: os registros, usuários, metas e comparações são fictícios.

A aba **Visão geral** apresenta seis indicadores (clientes, funcionários, vendas, receitas, despesas e lucro líquido) e os oito gráficos solicitados: barras mensais de vendas, linhas de vendas, pizza de despesas, rosca de clientes, área de receitas, barras horizontais de vendedores, medidor de meta e barras empilhadas de receitas e despesas.

O filtro permite selecionar o primeiro semestre, o segundo semestre ou o ano de 2026. Os totais financeiros são calculados a partir dos meses selecionados, e as distribuições dos gráficos correspondem aos indicadores. As comparações com o período anterior são simuladas. A tabela apresenta uma amostra de movimentações, não o livro contábil completo.

## Uso

Na Prévia, use o menu para navegar às seções, as abas para explorar vendas e finanças, o filtro de período para atualizar os resultados e a busca da tabela para encontrar registros. Clique em uma movimentação para abrir seus detalhes. As notificações podem ser marcadas como lidas. O botão **Exportar relatório** baixa um CSV separado por ponto e vírgula, com BOM UTF-8, compatível com Excel e Google Sheets. As preferências permitem alterar o nome da empresa, armazenado apenas no navegador.

## Execução local

Requer Node.js 22 e pnpm 11.25.0.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

O servidor de desenvolvimento escuta na porta 3000. Para verificar a compilação, executar os testes e gerar os arquivos estáticos:

```bash
pnpm check
pnpm test
pnpm build
```

## Organização

`src/App.tsx` concentra o layout e os controles da dashboard. `src/data.ts` contém os registros fictícios e calcula os indicadores; `src/components/Charts.tsx` contém os oito gráficos; `src/components/Movements.tsx` implementa busca, filtros, paginação e detalhes da tabela. `src/export.ts` exporta o relatório CSV e `src/styles.css` define o sistema visual e os pontos de quebra responsivos. `src/data.test.ts` verifica as invariantes dos dados.

## Recurso visual

O avatar utiliza as iniciais do administrador fictício, sem retrato associado a uma pessoa real. O logo Nexo foi criado em SVG para esta demonstração.
