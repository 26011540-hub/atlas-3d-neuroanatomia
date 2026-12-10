# Bolachas coronais, etapa C4: ventrículos vazados, frestas e altura do corte (10/12/2026)

Código: `src/js/14-bolachas.js`, um botão em `src/corpo.html` e os estilos em `src/estilo.css`. Capturas:
`capturas/coronais-c4/`. Não entrou nenhum dado novo: o molde usa as malhas dos ventrículos que o atlas já tem, e o
esquema da altura é desenho próprio.

## O que mudou

### Ventrículos vazados (botão "Ventrículos vazados", ligado por padrão na "Fatia em foco")

- **Cavidade:** em cada face, os ventrículos laterais, o III, o aqueduto e o IV são uma cavidade de verdade.
  - **Como sai:** por paridade, o mesmo método do corte do tronco. Isso acerta as malhas abertas na linha média,
    que o preenchimento comum não fechava.
  - **III ventrículo:** a fenda dele, de metades abertas, entra como cavidade quando encosta nas paredes do
    ventrículo.
- **Na fatia em foco:** a cavidade é um buraco na face, com borda escura. Por ele se vê o molde ventricular em 3D
  continuando atrás do corte, até 3 cm além da fatia.
  - O molde é azul translúcido, mais escuro no fundo, como um túnel.
  - O próprio desenho do molde limita o trecho visível, então ele não aparece na frente da face que se olha.
  - Na face posterior, o molde aparece do outro lado.
- **Fora da fatia em foco** ("Todas separadas"): a cavidade fica pintada na cor do ventrículo, sem buraco, porque os
  cartões são finos.
- A cavidade conta no clique e na lista.

### Frestas

Vazio fechado dentro do corte que não é ventrículo vira cavidade escura, em vez de deixar ver o modelo 3D por trás:
- o espaço sob o tentório, entre o lobo occipital e o cerebelo (cortes 9 a 11), que antes mostrava o cerebelo
  amarelo;
- fendas como a fissura corioidea junto ao hipocampo.

Ficam como espaços escuros, parecidos com as cisternas da peça.

### Esquema da altura do corte

No canto de baixo, à direita, há um esquema próprio do encéfalo em vista lateral, com o polo frontal à esquerda:
- uma marca para cada um dos 12 planos;
- uma faixa vermelha na fatia aberta;
- uma linha na face que se está vendo.

Ele acompanha a troca de corte e de face. A coluna de nomes da direita para acima dele.

### Desempenho

- **Trocar de fatia em foco:** 9 a 34 ms. As faces vazadas dos outros cortes são pintadas aos poucos em segundo
  plano, depois de entrar na fatia em foco.
- **Voltar para "Todas separadas":** cerca de 0,45 s, uma vez só, para repintar as 24 faces sem os buracos.

## Conferido

- Corte 6, de frente e de perto: ventrículos laterais e III vazados, com o molde atrás (capturas 1 e 2).
- Corte 6, oblíquo: o molde do ventrículo lateral sai pela cavidade e segue para trás (captura 3).
- Corte 10: cornos posteriores e IV ventrículo vazados, e a fresta sob o tentório escura (captura 4).
- Desligar "Ventrículos vazados" devolve os ventrículos do atlas e tira o molde.
- Ao sair do modo, os ventrículos voltam e o esquema some.
- Nenhum erro no console.

## Limites e decisões para você

- **Corno temporal (inferior):** em alguns cortes, parte dele não fecha como cavidade e fica como fresta escura, sem
  o molde, porque a malha do modelo é fina ali. Dá para tratar caso a caso na revisão (C5).
- **Frestas escuras ou fechadas:** pus as frestas como cavidade escura. A outra opção é fechá-las com tecido; diga
  se prefere.
- **Profundidade do molde:** mostra até 3 cm atrás da fatia. Dá para mostrar o sistema ventricular inteiro, mas
  fica mais confuso.
