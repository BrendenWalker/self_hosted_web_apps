"""add turn_in_date to pets

Revision ID: 0008_add_turn_in_date
Revises: 0007_add_daily_food_grams
Create Date: 2026-12-26 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

revision = '0008_add_turn_in_date'
down_revision = '0007_add_daily_food_grams'
branch_labels = None
depends_on = None


def upgrade():
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    if 'pets' not in inspector.get_table_names():
        return
    columns = [col['name'] for col in inspector.get_columns('pets')]
    if 'turn_in_date' not in columns:
        op.add_column('pets', sa.Column('turn_in_date', sa.Date(), nullable=True))


def downgrade():
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    if 'pets' not in inspector.get_table_names():
        return
    columns = [col['name'] for col in inspector.get_columns('pets')]
    if 'turn_in_date' in columns:
        op.drop_column('pets', 'turn_in_date')
