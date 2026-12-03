import { Link, Stack } from 'expo-router';
import styled from 'styled-components/native';

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 20px;
  margin-bottom: 12px;
`;

const LinkText = styled.Text`
  color: ${({ theme }) => theme.colors.playerB};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 14px;
`;

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Não encontrado' }} />
      <Container>
        <Title>Tela não encontrada</Title>
        <Link href="/">
          <LinkText>Voltar para a Arena</LinkText>
        </Link>
      </Container>
    </>
  );
}