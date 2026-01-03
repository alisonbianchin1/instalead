# 🔧 Como Adicionar Python ao PATH do Windows

## Problema

Você instalou o Python mas o terminal não encontra o comando `python`.

## Solução Rápida - 3 Opções:

---

## ✅ OPÇÃO 1: Reinstalar Python (Recomendado)

1. **Desinstalar Python atual:**
   - Painel de Controle → Programas → Desinstalar Python
2. **Baixar Python novamente:**

   - Acesse: https://www.python.org/downloads/
   - Clique em "Download Python 3.12.x"

3. **Durante a Instalação:**

   - ⚠️ **IMPORTANTE:** Marque a caixa **"Add python.exe to PATH"**
   - Clique em "Install Now"
   - Aguarde finalizar

4. **Teste:**
   - Feche e abra o PowerShell novamente
   - Execute: `python --version`

---

## ✅ OPÇÃO 2: Adicionar ao PATH Manualmente

### Passo 1: Encontrar onde o Python foi instalado

Locais comuns:

- `C:\Users\SEU_USUARIO\AppData\Local\Programs\Python\Python312`
- `C:\Python312`
- `C:\Program Files\Python312`

### Passo 2: Adicionar ao PATH

1. Pressione `Win + Pause` (ou `Win` e pesquise "Variáveis de Ambiente")
2. Clique em "Variáveis de ambiente"
3. Em "Variáveis do sistema", encontre **Path** e clique em "Editar"
4. Clique em "Novo" e adicione:
   - `C:\Users\SEU_USUARIO\AppData\Local\Programs\Python\Python312`
   - `C:\Users\SEU_USUARIO\AppData\Local\Programs\Python\Python312\Scripts`
5. Clique em "OK" em todas as janelas
6. **Feche e abra o PowerShell novamente**
7. Teste: `python --version`

---

## ✅ OPÇÃO 3: Instalar via Microsoft Store (Mais Fácil)

1. Abra a **Microsoft Store**
2. Pesquise por **"Python 3.12"**
3. Clique em **"Obter"** / **"Instalar"**
4. Aguarde a instalação completar
5. Feche e abra o PowerShell
6. Teste: `python --version`

**Vantagem:** Adiciona automaticamente ao PATH

---

## 🧪 Teste Final

Após seguir uma das opções acima:

1. **Feche todos os terminais PowerShell abertos**
2. **Abra um novo PowerShell**
3. Execute:

```powershell
python --version
```

**Resultado esperado:**

```
Python 3.12.x
```

4. Se funcionar, continue com:

```powershell
cd "c:\Users\PC GAMER\Desktop\testeapi-main"
python -m pip install -r requirements.txt
```

---

## ❓ Ainda não funciona?

Execute este comando para diagnóstico:

```powershell
$env:Path -split ';' | Select-String -Pattern 'Python'
```

Isso mostrará se Python está no PATH.

---

## 📞 Próximo Passo

Depois que `python --version` funcionar, volte aqui e me avise para continuarmos! 🚀
