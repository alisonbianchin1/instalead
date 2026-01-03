"""Script para criar cliente de teste"""
from database import SessionLocal
from models import Client

def create_test_client():
    db = SessionLocal()
    
    # Verifica se já existe
    existing = db.query(Client).filter_by(id=1).first()
    if existing:
        print(f"✅ Cliente já existe: {existing.name}")
        db.close()
        return
    
    # Cria novo cliente
    client = Client(
        id=1,
        name="Nome da Empresa",
        email="empresa@exemplo.com",
        access_token="fake_token_for_testing",
        instagram_account_id="123456789",
        page_id="987654321",
        verify_token="test_verify_token"
    )
    
    db.add(client)
    db.commit()
    print(f"✅ Cliente criado: {client.name}")
    db.close()

if __name__ == "__main__":
    create_test_client()
