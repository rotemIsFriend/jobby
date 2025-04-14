from passlib.context import CryptContext

class AuthService:
    _pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

    @staticmethod
    def hash_password(password: str) -> str:
        """
        Hash a plain text password using bcrypt.
        """
        return AuthService._pwd_context.hash(password)

    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """
        Verify a plain password against a previously hashed password.
        """
        return AuthService._pwd_context.verify(plain_password, hashed_password)
