from sqlalchemy.orm import Session
from app.core.database import Base, engine
from app.models import User
from app.repositories import user_repo, document_repo
from app.schemas.user import UserCreate
from app.db.seed_documents import seed_official_university_documents

def init_db(db: Session) -> None:
    # Create all tables
    Base.metadata.create_all(bind=engine)

    # Seed Admin User if none exists
    admin = user_repo.get_user_by_email(db, "admin@university.edu")
    if not admin:
        admin_in = UserCreate(
            name="University Admin",
            email="admin@university.edu",
            password="admin123",
            role="admin"
        )
        admin = user_repo.create_user(db, admin_in)
        print("Created default admin user: admin@university.edu / admin123")

    # Seed Student User if none exists
    student = user_repo.get_user_by_email(db, "student@university.edu")
    if not student:
        student_in = UserCreate(
            name="Alex Rivera",
            email="student@university.edu",
            password="student123",
            role="student"
        )
        student = user_repo.create_user(db, student_in)
        print("Created default student user: student@university.edu / student123")

    # Seed all 18 official university documents
    seed_official_university_documents(db, admin.id)
