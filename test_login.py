"""Script para testar o sistema de login/registro"""
import requests
import json

BASE_URL = "http://localhost:5000"

def test_register():
    """Testa registro de nova conta"""
    print("🧪 Testando registro...")
    
    data = {
        "name": "Empresa Teste",
        "email": "teste@empresa.com",
        "password": "senha123456"
    }
    
    response = requests.post(f"{BASE_URL}/api/auth/register", json=data)
    print(f"Status: {response.status_code}")
    print(f"Resposta: {response.json()}")
    print()
    
    return response.json().get('success', False)

def test_login():
    """Testa login com conta criada"""
    print("🧪 Testando login...")
    
    data = {
        "email": "teste@empresa.com",
        "password": "senha123456"
    }
    
    response = requests.post(f"{BASE_URL}/api/auth/login", json=data)
    print(f"Status: {response.status_code}")
    print(f"Resposta: {response.json()}")
    print()
    
    return response.json().get('success', False)

def test_dashboard():
    """Testa acesso ao dashboard"""
    print("🧪 Testando dashboard...")
    
    response = requests.get(f"{BASE_URL}/dashboard")
    print(f"Status: {response.status_code}")
    print(f"Dashboard carregou: {'✅' if response.status_code == 200 else '❌'}")
    print()

if __name__ == "__main__":
    print("=" * 50)
    print("TESTE DO SISTEMA DE LOGIN")
    print("=" * 50)
    print()
    
    # Teste 1: Registro
    if test_register():
        print("✅ Registro funcionando!")
    else:
        print("❌ Erro no registro")
    
    # Teste 2: Login
    if test_login():
        print("✅ Login funcionando!")
    else:
        print("❌ Erro no login")
    
    # Teste 3: Dashboard
    test_dashboard()
    
    print("=" * 50)
    print("TESTES CONCLUÍDOS")
    print("=" * 50)
