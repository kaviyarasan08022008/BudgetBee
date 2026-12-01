import datetime
import calendar
from sqlalchemy.orm import Session
from app.database import engine, SessionLocal, Base
from app.models.user import User
from app.models.category import Category
from app.models.transaction import Income, Expense, Transaction
from app.models.budget import Budget
from app.models.savings import SavingsGoal
from app.models.notification import Notification
from app.auth import get_password_hash

def seed_database():
    print("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if demo user already exists
        email = "demo@budgetbee.com"
        demo_user = db.query(User).filter(User.email == email).first()
        if demo_user:
            print("Database already seeded. Skipping...")
            return
            
        print("Creating demo user...")
        demo_user = User(
            email=email,
            full_name="Alex Jenkins",
            hashed_password=get_password_hash("password123")
        )
        db.add(demo_user)
        db.commit()
        db.refresh(demo_user)
        
        user_id = demo_user.id
        print(f"Created user '{demo_user.full_name}' (ID: {user_id})")
        
        # Create Categories
        print("Creating default categories...")
        expense_names = ["Food", "Shopping", "Travel", "Bills", "Entertainment", "Education", "Health", "Rent", "Other"]
        income_names = ["Salary", "Investment", "Other"]
        
        cat_map = {}
        for name in expense_names:
            cat = Category(name=name, type="expense", user_id=user_id)
            db.add(cat)
            db.commit()
            db.refresh(cat)
            cat_map[f"expense_{name}"] = cat.id
            
        for name in income_names:
            cat = Category(name=name, type="income", user_id=user_id)
            db.add(cat)
            db.commit()
            db.refresh(cat)
            cat_map[f"income_{name}"] = cat.id
            
        # Helper lists for dates (current and past month)
        today = datetime.date.today()
        # Let's get current month and past month
        curr_year, curr_month = today.year, today.month
        
        past_month = curr_month - 1
        past_year = curr_year
        if past_month <= 0:
            past_month = 12
            past_year = curr_year - 1
            
        print("Creating budget targets...")
        # Create Budgets for Current and Past Month
        # Current Month Budgets
        curr_m_str = f"{curr_year}-{curr_month:02d}"
        curr_budgets = [
            Budget(user_id=user_id, category_id=cat_map["expense_Food"], limit_amount=500.0, month=curr_m_str),
            Budget(user_id=user_id, category_id=cat_map["expense_Shopping"], limit_amount=300.0, month=curr_m_str),
            Budget(user_id=user_id, category_id=cat_map["expense_Bills"], limit_amount=200.0, month=curr_m_str),
            Budget(user_id=user_id, category_id=cat_map["expense_Rent"], limit_amount=1200.0, month=curr_m_str),
            Budget(user_id=user_id, category_id=cat_map["expense_Entertainment"], limit_amount=150.0, month=curr_m_str)
        ]
        
        # Past Month Budgets
        past_m_str = f"{past_year}-{past_month:02d}"
        past_budgets = [
            Budget(user_id=user_id, category_id=cat_map["expense_Food"], limit_amount=450.0, month=past_m_str),
            Budget(user_id=user_id, category_id=cat_map["expense_Shopping"], limit_amount=250.0, month=past_m_str),
            Budget(user_id=user_id, category_id=cat_map["expense_Bills"], limit_amount=200.0, month=past_m_str),
            Budget(user_id=user_id, category_id=cat_map["expense_Rent"], limit_amount=1200.0, month=past_m_str)
        ]
        
        db.add_all(curr_budgets + past_budgets)
        db.commit()
        
        print("Seeding transaction history (Incomes & Expenses)...")
        
        # --- Seed Incomes ---
        incomes_data = [
            # Past Month Incomes
            {"amount": 4200.00, "cat": "income_Salary", "date": datetime.date(past_year, past_month, 1), "desc": "Monthly corporate salary"},
            {"amount": 350.00, "cat": "income_Investment", "date": datetime.date(past_year, past_month, 12), "desc": "Quarterly dividend payouts"},
            {"amount": 250.00, "cat": "income_Other", "date": datetime.date(past_year, past_month, 20), "desc": "Sold old office desk on Marketplace"},
            
            # Current Month Incomes
            {"amount": 4200.00, "cat": "income_Salary", "date": datetime.date(curr_year, curr_month, 1), "desc": "Monthly corporate salary"},
            {"amount": 480.00, "cat": "income_Other", "date": datetime.date(curr_year, curr_month, 15), "desc": "Freelance web consulting gig"}
        ]
        
        for inc in incomes_data:
            new_inc = Income(
                user_id=user_id,
                amount=inc["amount"],
                category_id=cat_map[inc["cat"]],
                date=inc["date"],
                description=inc["desc"]
            )
            db.add(new_inc)
            db.commit()
            db.refresh(new_inc)
            
            # Add transaction log
            new_trans = Transaction(
                user_id=user_id,
                type="income",
                amount=inc["amount"],
                category_id=cat_map[inc["cat"]],
                date=inc["date"],
                description=inc["desc"],
                income_id=new_inc.id
            )
            db.add(new_trans)
            db.commit()
            
        # --- Seed Expenses ---
        expenses_data = [
            # Past Month Expenses
            {"amount": 1200.00, "cat": "expense_Rent", "date": datetime.date(past_year, past_month, 1), "desc": "Apartment rental payment"},
            {"amount": 165.40, "cat": "expense_Bills", "date": datetime.date(past_year, past_month, 4), "desc": "Electricity and high-speed fiber internet"},
            {"amount": 89.50, "cat": "expense_Food", "date": datetime.date(past_year, past_month, 6), "desc": "Weekly grocery list"},
            {"amount": 145.00, "cat": "expense_Shopping", "date": datetime.date(past_year, past_month, 8), "desc": "New sneakers"},
            {"amount": 112.30, "cat": "expense_Food", "date": datetime.date(past_year, past_month, 14), "desc": "Whole Foods haul"},
            {"amount": 75.00, "cat": "expense_Travel", "date": datetime.date(past_year, past_month, 18), "desc": "Gas refuel"},
            {"amount": 180.00, "cat": "expense_Shopping", "date": datetime.date(past_year, past_month, 22), "desc": "New desk lamp & books"},  # Shopping budget exceeded (limit 250, total 325)
            {"amount": 95.00, "cat": "expense_Food", "date": datetime.date(past_year, past_month, 25), "desc": "Weekend dinner outing"},
            
            # Current Month Expenses
            {"amount": 1200.00, "cat": "expense_Rent", "date": datetime.date(curr_year, curr_month, 1), "desc": "Apartment rental payment"},
            {"amount": 178.50, "cat": "expense_Bills", "date": datetime.date(curr_year, curr_month, 3), "desc": "Water and electricity bills"},
            {"amount": 124.00, "cat": "expense_Food", "date": datetime.date(curr_year, curr_month, 5), "desc": "Trader Joe's organic groceries"},
            {"amount": 95.20, "cat": "expense_Shopping", "date": datetime.date(curr_year, curr_month, 9), "desc": "Warm winter hoodie"},
            {"amount": 62.00, "cat": "expense_Entertainment", "date": datetime.date(curr_year, curr_month, 12), "desc": "Movie tickets and popcorn combo"},
            {"amount": 145.80, "cat": "expense_Food", "date": datetime.date(curr_year, curr_month, 17), "desc": "Costco monthly stock-up"},
            {"amount": 80.00, "cat": "expense_Travel", "date": datetime.date(curr_year, curr_month, 20), "desc": "Weekly train pass & transit cards"},
            {"amount": 55.40, "cat": "expense_Food", "date": datetime.date(curr_year, curr_month, 22), "desc": "Takeout sushi for lunch"},
            {"amount": 25.00, "cat": "expense_Health", "date": datetime.date(curr_year, curr_month, 24), "desc": "Pharmacy prescriptions"}
        ]
        
        for exp in expenses_data:
            new_exp = Expense(
                user_id=user_id,
                amount=exp["amount"],
                category_id=cat_map[exp["cat"]],
                date=exp["date"],
                description=exp["desc"]
            )
            db.add(new_exp)
            db.commit()
            db.refresh(new_exp)
            
            # Add transaction log
            new_trans = Transaction(
                user_id=user_id,
                type="expense",
                amount=exp["amount"],
                category_id=cat_map[exp["cat"]],
                date=exp["date"],
                description=exp["desc"],
                expense_id=new_exp.id
            )
            db.add(new_trans)
            db.commit()
            
        print("Creating savings targets...")
        # --- Seed Savings Goals ---
        savings_goals = [
            SavingsGoal(user_id=user_id, name="Emergency Backup Fund", target_amount=10000.0, current_amount=4500.0, target_date=datetime.date(curr_year + 1, 1, 1), is_completed=False),
            SavingsGoal(user_id=user_id, name="Summer Europe Getaway", target_amount=5000.0, current_amount=1500.0, target_date=datetime.date(curr_year, 8, 15), is_completed=False),
            SavingsGoal(user_id=user_id, name="Home Office Upgrade (M3 Macbook)", target_amount=1800.0, current_amount=1800.0, target_date=datetime.date(curr_year, curr_month, 10), is_completed=True)
        ]
        db.add_all(savings_goals)
        db.commit()
        
        print("Creating alerts & notifications...")
        # --- Seed Notifications ---
        notifications = [
            Notification(
                user_id=user_id,
                message=f"Budget Alert: You exceeded your budget limit of $250.00 for 'Shopping' in {past_m_str}! Total spent: $325.00.",
                type="budget_alert",
                is_read=True,
                created_at=datetime.datetime.utcnow() - datetime.timedelta(days=15)
            ),
            Notification(
                user_id=user_id,
                message="Congratulations! You've achieved your savings goal 'Home Office Upgrade (M3 Macbook)' of $1,800.00!",
                type="goal_achieved",
                is_read=False,
                created_at=datetime.datetime.utcnow() - datetime.timedelta(days=2)
            ),
            Notification(
                user_id=user_id,
                message="Welcome to BudgetBee! Start mapping your budget targets to optimize your financial habits.",
                type="general",
                is_read=False,
                created_at=datetime.datetime.utcnow() - datetime.timedelta(days=3)
            )
        ]
        db.add_all(notifications)
        db.commit()
        
        print("Database successfully seeded with high-fidelity analytics data!")
        print(f"Log in credentials:")
        print(f" -> Email: {email}")
        print(f" -> Password: password123")
        
    except Exception as e:
        print("Error seeding database:", e)
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
