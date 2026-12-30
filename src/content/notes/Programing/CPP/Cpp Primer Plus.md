
[Bjarne Stroustrup](https://www.stroustrup.com/)

## 指针

### 4.7.4 使用 new 来分配内存

下面是两种指针创建方式

```c++
//
int *pn = new int;
int higgens;
int *pt = &higgens;
```

>在这两种情况（pn 和 pt）下，都是将一个 int 变量的地址赋给了指针。在第二种情况下，可以通过名称 higgens 来访问该 int，在第一种情况下，则只能通过该指针进行访问。这引出了一个问题：pn 指向的内存没有名称，如何称呼它呢？我们说 pn 指向一个数据对象，这里的“对象”不是“面向对象编程”中的对象，而是一样“东西”。术语“数据对象”比“变量”更通用，它指的是为数据项分配的内存块。因此，变量也是数据对象，但 pn 指向的内存不是变量。乍一看，处理数据对象的指针方法可能不太好用，但它使程序在管理内存方面有更大的控制权。

>对于指针，需要指出的另一点是，new 分配的内存块通常与常规变量声明分配的内存块不同变量 nights 和 pd 的值都存储在被称为栈（stack）的内存区域中，而 new 从被称为堆（heap）或自由存储区（free store）的内存区域分配内存。

![](assets/Cpp%20Primer%20Plus/file-20261104173028648.png)


![](assets/Cpp%20Primer%20Plus/file-20261104173507752.png)

## 函数

### 函数指针

若一个函数原型为，`double pam(int);`，对于这个函数的正确指针定义即为使用(* 变量名)替换函数名即可`double (*pf)(int);`

![](assets/Cpp%20Primer%20Plus/file-20261104182156602.png)



### 返回引用

和传递参数一样，函数的返回值一般也是一个右值，临时值，我们可以通过添加`&`，表示返回引用，即可当作左值，该函数返回值又称为被引用的对象的别名，当然需要注意的是函数内变量的作用域，否则会出现指针悬空的现象。

特殊的是，在此情况下如下可能略显不符合常理的代码块是合法的
```c++
//赋值表达式中，左边的子表达式必须标识一个可修改的内存块，
//函数返回值指向dup的引用，正好满足这一点
accumulate(dup, five) = four;

//accumulate大致定义功能如下
free_throws & accumulate(free_throws & target, const free_throws & source);

//若只希望能够通过函数修改，而不是赋值语句对该左值进行修改，则可以加上const
```


### 对象、继承和引用

继承其中一个特征是，基类的引用可以指向派生类对象，无需进行强制转换，因此可以定义一个接收基类引用作为参数的函数，而在实际调用时传入派生类对象


### 函数重载

函数重载的关键在于参数列表，也称作函数特征标(function signature)。对于同名函数，允许包含不同的参数类型和数目，其中需要注意类型引用与类型本身视为同一特征标，而有无const则视为不同。变量名与顺序则是无关紧要的。

```c++
void dribble(char * bits);
void dribble(const char * cbits);
void dabble(char * bits);
void drivel(const char * bits);
```

由于类型引用与类型本身不做区分，而引用参数区分左右值引用，再加上const，变化可以非常复杂，因此还存在以下重载引用参数使用情况，尤其常见于类设计与STL中。

```c++
void sink(double & r1);       // matches modifiable lvalue
void sank(const double & r2); // matches modifiable or const lvalue, rvalue
void sunk(double && r3);      // mathces rvalue
//本质上rvalue是一个临时值，因此可以理解为不可变

void staff(double & rs);        // matches modifiable lvalue
void staff(const double & rcs); // matches rvalue, const lvalue
void stove(double & r1);        // matches modifiable lvalue
void stove(const double & r2);  // matches const lvalue
void stove(double && r3);       // matches rvalue

//函数将根据左值、const还是右值进行最佳匹配
double x = 55.5;
const double y = 32.0;
stove(x);              // calls stove(double &)
stove(y);              // calls stove(const double &)
stove(x+y);            // calls stove(double &&)
//如果没有定义函数 stove(double &&)，stove(x+y)将调用函数 stove(const double &)。
``` 


> [!NOTE] 名称修饰
> C++如何跟踪每一个重载函数呢？它给这些函数指定了秘密身份。使用 C++开发工具中的编辑器编写和编译程序时，C++编译器将执行一些神奇的操作—名称修饰（name decoration）或名称矫正（name mangling），它根据函数原型中指定的形参类型对每个函数名进行加密。请看下述未经修饰的函数原型：
> 	`long MyFunctionFoo(int, float);`
> 这种格式对于人类来说很适合；我们知道函数接受两个参数（一个为 int 类型，另一个为 float 类型），并返回一个 long 值。而编译器将名称转换为不太好看的内部表示，来描述该接口，如下所示：
> 	`?MyFunctionFoo@@YAXH`
> 对原始名称进行的表面看来无意义的修饰（或矫正，因人而异）将对参数数目和类型进行编码。添加的一组符号随函数特征标而异，而修饰时使用的约定随编译器而异。


### 显示具体化

- 第三代具体化(ISO/ANSI C++标准)如下
	- 对于给定的函数名，可以有非模板函数、模板函数以及显式具体化模板函数及各自的重载版本
	- 显示具体化的原型和定义以`template<>`开头，并通过名称来指出类型
	- 具体化优先于常规模板，非模板优先于具体化和常规模板

除了具体化，还有一个涉及的词是实例化，对于模板函数在编译过程由编译器补充的函数的具体定义，就称作该函数的一个隐式实例化。为此也可以在程序中手动显示实例化，也就是要求编译器主动生成函数的某一具体定义。格式上比起具体化少一个`<>`，如：`template void Swap<int>(int, int); // explicit instantiation`

而具体化则表示不使用编译器生成的具体版本，而是由程序员自行定义，因此优先级要高于常规模板。


### 编译器如何选择具体使用的函数版本

对于一系列符合要求的候选函数列表，在选择最佳可行函数时，按序遵循如下原则
- 完全匹配，此时常规函数优先于模板
- 提升转换(自动转换，如char、shorts自动转换为int，float转换为double)
- 标准转换(即强制转换，int转换为char，long转换为double)
- 用户定义的转换

其中对于完全匹配，C++允许如下“无关紧要的转换”，均视为完全匹配
![](assets/Cpp%20Primer%20Plus/file-20261227224401549.png)


## 内存模型与名称空间


### 静态存储持续性

![](assets/Cpp%20Primer%20Plus/file-20261228104615699.png)

#### 外部链接性


链接性为外部的变量称为外部变量，同时由于其对所有函数均可见，因此也称为全局变量。并且具有跨文件(编译单元)的能力，因此具备如下规则以便于正常使用
- 单定义规则
	- 由于每个使用外部变量的文件都必须对其进行声明，为避免歧义，C++提供了两种声明方式以满足“单定义”，一种是定义声明(defining declaration)简称定义，这将为变量分配空间，一种是引用声明(referencing declaration)简称声明，这并不会为变量分配空间，其中引用声明需要使用关键字`extern`

#### 内部链接性

上述提到跨文件的外部变量可以使用`extern`关键字进行同名变量复用，如果此时希望其他文件存在同名外部变量的前提下，在本文件内定义同名但作用域为单文件的变量呢？此时如果直接省略`extern`将由于“单定义规则”触发冲突，此时可以利用`static`关键字的特性，将`static`限定符用于作用域为整个文件的变量时，该变量的链接性将为内部的。

#### 无连接性

除此之外，`static`当然也可以用作于代码块中定义的变量，尽管此时变量的作用域仍然受限，但区别于普通变量的是，无论该代码块活跃与否，该局部变量的存储持续性为静态的，意味着如果在两次函数调用之间，变量的值将保持不变，因此可以用于跨函数的变量传递，同时，如果对静态局部变量进行了初始化，这只会在程序启动时进行一次，后续将不再进行。


#### 说明符与限定符

##### CV限定符

C表示`const`，V表示`volatile`，其中const表示要求程序在内存被初始化后不能进行修改，volatile则正好相反，表明即使程序代码没有对内存单元进行修改，其值也有可能发生变化。常见于将一个指针指向某个硬件位置，包含了来自串行端口的时间或者信息，表明硬件可能修改变量内容，或者两个程序可以进行相互影响以共享数据。该关键字的作用主要是为了改善编译器的优化能力，例如编译器在编译中如果发现某几条语句多次使用了同一个变量，可能并不会让程序进行多次查找，而是将值缓存到寄存器，这种优化的假设基于变量不会发生变化，因此在特殊使用中，我们希望编译器不进行这种优化，即使用volatile进行说明。

##### mutable

使用mutable进行对结构或者类内部的成员进行标记，可以使得该变量即使为const，也能修改该变量的mutable成员。

##### const

const在声明全局变量时，同样有static的效果，能够将全局变量的链接性变为内部。同时在声明外部的链接性同样要使用extern
因此下面两种定义是等效的
```
const int fingers = 10;
static const int fingers = 10;
//funciton
```

#### 函数的链接性

函数本质上是函数指针，也就是特殊变量，同样适用于const、static等等的链接性规则。


#### 语言链接性

![](assets/Cpp%20Primer%20Plus/file-20261228113736082.png)

![](assets/Cpp%20Primer%20Plus/file-20261228113805798.png)



### 动态内存

#### 定位new运算符

通常使用new关键字负责在堆上寻找一个满足的内存块。但还存在另一种new的使用特性，称为placement new运算符，允许在指定的位置上进行内存分配和使用。

具体既可以包括对非new分配的静态空间进行覆盖，也可以对new分配的堆空间进行覆盖，写法如下

```c++
char buffer[BUF]; // chunk of memory to placement;
int main(){
	double *pd;
	pd = new (buffer) double[N]; //use buffer array
	
	//也可以做对buffer地址的偏移
	pd = new (buffer + N * sizeof(double)) double[N];
	
	//对于非new分配的buffer，不需要使用delete进行收尾
}
```


### OOP







