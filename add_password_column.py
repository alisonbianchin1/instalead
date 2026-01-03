"""Script para adicionar coluna password_hash na tabela clients"""
from database import SessionLocal, engine
from sqlalchemy import text

def add_password_column():
    """Adiciona coluna password_hash se não existir"""
    
    # Conecta ao banco
    connection = engine.connect()
    
    try:
        # Verifica se a coluna já existe
        result = connection.execute(text("PRAGMA table_info(clients)"))
        columns = [row[1] for row in result]
        
        if 'password_hash' not in columns:
            # Adiciona a coluna
            connection.execute(text("ALTER TABLE clients ADD COLUMN password_hash VARCHAR(255)"))
            connection.commit()
            print("✅ Coluna password_hash adicionada com sucesso!")
        else:
            print("✅ Coluna password_hash já existe")
            
    except Exception as e:
        print(f"❌ Erro ao adicionar coluna: {e}")
        connection.rollback()
    finally:
        connection.close()

if __name__ == "__main__":
    add_password_column()
